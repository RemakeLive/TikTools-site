import { docLocales } from '../docs/locales.ts';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { sha256File, walkFiles } from './lib/fs-artifacts.ts';
import { sourceCommit as gitSourceCommit, workingTreeDirty } from './lib/git-tools.ts';
import { siteConfig } from './lib/site-config.ts';
import { ownerManifestPath } from './publish-site.ts';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist/site');
const sourceCommit = gitSourceCommit(root);
// The release snapshot refreshes inside the site workflow by design (see build-provenance.ts).
const dirty = workingTreeDirty(root, ['docs/experience/releases.json']);
if (dirty && process.env.TIKTOOLS_SITE_ALLOW_DIRTY !== '1') throw new Error('Commit the site source before assembling an artifact, or set TIKTOOLS_SITE_ALLOW_DIRTY=1 for a local preview.');
await readFile(resolve(root, 'dist/docs/docs/index.html'));
await readFile(resolve(root, 'dist/landing/index.html'));
await readFile(resolve(root, 'dist/landing/en/index.html'));
const info = JSON.parse(await readFile(resolve(root, 'dist/docs/.build-info.json'), 'utf8')) as { sourceCommit: string; base: string; dirty: boolean; kind: string };
if (info.sourceCommit !== sourceCommit || info.base !== siteConfig().base || info.kind !== 'docs' || (!dirty && info.dirty)) throw new Error('Rebuild docs: its source revision or deployment base differs from this assembly.');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
// Reserve the root and the entire landing namespace before copying docs.
const docs = resolve(root, 'dist/docs');
for (const file of await walkFiles(docs)) {
  const path = relative(docs, file).replaceAll('\\', '/');
  if (path === 'index.html' || path.startsWith('landing/')) throw new Error(`Docs output overlaps landing: ${path}`);
}
await cp(docs, output, { recursive: true });
await cp(resolve(root, 'dist/landing'), resolve(output, 'landing'), { recursive: true, force: false, errorOnExist: true });
await cp(resolve(output, 'landing/index.html'), resolve(output, 'index.html'), { force: false, errorOnExist: true });
// The docs sitemap does not know the landing pages; append them.
const sitemapPath = resolve(output, 'sitemap.xml');
const sitemap = await readFile(sitemapPath, 'utf8');
const config = siteConfig();
const landingUrls = ['', 'landing/', ...docLocales.map(locale => `landing/${locale}/`)]
  .map((path) => `  <url><loc>${config.url}${path}</loc></url>\n`)
  .join('');
await writeFile(sitemapPath, sitemap.replace('</urlset>', `${landingUrls}</urlset>`));
const manifest: Record<string, string> = {};
for (const path of (await walkFiles(output)).sort()) {
  manifest[relative(output, path).replaceAll('\\', '/')] = await sha256File(path);
}
const manifestName = ownerManifestPath('site');
await writeFile(resolve(output, manifestName), `${JSON.stringify({ version: 1, owner: 'site', sourceCommit, dirty, base: siteConfig().base, files: manifest }, null, 2)}\n`);
console.log(`Assembled ${Object.keys(manifest).length} files from ${sourceCommit}${dirty ? ' (local dirty preview)' : ''} into dist/site.`);
