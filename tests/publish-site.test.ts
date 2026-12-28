import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import {
  ownerManifestPath, parseSiteManifest, planSiteUpdate,
  type ExistingFile, type SiteArtifact, type SiteManifest,
} from '../scripts/publish-site.ts';

const base = '/studio/';
const encoder = new TextEncoder();
const bytes = (value: string) => encoder.encode(value);
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const source = 'b'.repeat(40);

const artifact = (owner: string, values: Record<string, string>, deploymentBase = base): SiteArtifact => {
  const files = new Map(Object.entries(values).map(([path, value]) => [path, bytes(value)]));
  const manifest: SiteManifest = {
    version: 1,
    owner,
    sourceCommit: source,
    dirty: false,
    base: deploymentBase,
    files: Object.fromEntries(Object.entries(values).map(([path, value]) => [path, hash(value)])),
  };
  return { manifest, manifestBytes: bytes(JSON.stringify(manifest) + '\n'), files };
};

const applyPlan = (current: Map<string, ExistingFile>, plan: Awaited<ReturnType<typeof planSiteUpdate>>) => {
  for (const path of plan.deletes) current.delete(path);
  for (const write of plan.writes) {
    const value = write.bytes;
    current.set(write.path, { mode: '100644', read: async () => value });
  }
};

describe('site owner publishing', () => {

  test.each(['/remakelive-studio/', '/TikTools-app/'])('migrates only the previous owner manifest from %s', async formerBase => {
    const owner = 'site';
    const candidate = artifact(owner, { 'index.html': 'docs' });
    const old = bytes(JSON.stringify({ ...candidate.manifest, base: formerBase }));
    const current = new Map<string, ExistingFile>();
    for (const [path, value] of candidate.files) current.set(path, { mode: '100644', read: async () => value });
    current.set(ownerManifestPath(owner), { mode: '100644', read: async () => old });
    expect(() => parseSiteManifest(old, base, source, owner)).toThrow();
    expect(() => parseSiteManifest(old, base, undefined, 'app', true)).toThrow('owner');
    expect(() => parseSiteManifest(old, '/other/', undefined, owner, true)).toThrow();
    const plan = await planSiteUpdate(current, candidate, undefined, { owner });
    expect(plan.writes.map((item) => item.path)).toContain(ownerManifestPath(owner));
  });

  test('rejects migration of an unrelated deployment path', () => {
    const { manifest } = artifact('site', { 'index.html': 'docs' });
    const old = bytes(JSON.stringify({ ...manifest, base: '/unrelated/' }));
    expect(() => parseSiteManifest(old, base, undefined, 'site', true)).toThrow();
  });

  test('manifest owner round-trips and mismatched owners are rejected', () => {
    const site = artifact('site', { 'index.html': 'docs' });
    expect(parseSiteManifest(site.manifestBytes, base, source, 'site').owner).toBe('site');
    expect(() => parseSiteManifest(site.manifestBytes, base, source, 'app')).toThrow('owner');
    expect(ownerManifestPath('site')).toBe('site-manifest.site.json');
  });

  test('publishing docs preserves app-owned demo and api paths', async () => {
    // Arrange: the app owner already published demo + api on this branch.
    const current = new Map<string, ExistingFile>();
    const app = artifact('app', { 'demo/index.html': 'demo', 'api/v1/site-api.json': 'api' }, '/remakelive-studio/');
    applyPlan(current, await planSiteUpdate(current, app, undefined, { owner: 'app' }));

    // Act
    const site = artifact('site', { 'index.html': 'docs v1' });
    const plan = await planSiteUpdate(current, site, undefined, { owner: 'site' });
    applyPlan(current, plan);

    // Assert
    expect(plan.deletes).toEqual([]);
    expect(current.has('demo/index.html')).toBe(true);
    expect(current.has('api/v1/site-api.json')).toBe(true);
    expect(await current.get(ownerManifestPath('app'))?.read()).toEqual(app.manifestBytes);
    expect(plan.preservedForeignFiles).toBe(3);
  });
});
