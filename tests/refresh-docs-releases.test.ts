import { describe, expect, test } from 'bun:test';
import { installerPlatform } from '../docs/experience/release.ts';
import { fetchPublishedReleases, staleRelease, type Release, type Snapshot } from '../scripts/release/refresh-docs-releases.ts';

const releasePage = 'https://github.com/RemakeLive/remakelive-studio/releases/tag/';

function release(tag: string, publishedAt: string | null, draft = false): Release {
  return {
    tag_name: tag,
    name: tag,
    html_url: `${releasePage}${tag}`,
    published_at: publishedAt,
    draft,
    prerelease: false,
    body: '',
    assets: [],
  };
}

function snapshot(...tags: string[]): Snapshot {
  return { releases: tags.map(tag => ({ tag, publishedAt: '2026-12-01T00:00:00Z' })) };
}

function respondWith(body: unknown, status = 200) {
  return async () => new Response(JSON.stringify(body), { status });
}

describe('staleRelease', () => {
  test('passes when the newest published release is in the snapshot', () => {
    const published = [release('v4.6.0', '2026-11-01T00:00:00Z'), release('v4.7.0', '2026-12-09T00:00:00Z')];
    expect(staleRelease(snapshot('v4.7.0', 'v4.6.0'), published)).toBeUndefined();
  });

  test('reports the newest published release when the snapshot lags it', () => {
    const published = [release('v4.7.0', '2026-12-09T00:00:00Z'), release('v4.8.0', '2026-12-20T00:00:00Z')];
    expect(staleRelease(snapshot('v4.7.0'), published)?.tag_name).toBe('v4.8.0');
  });

  test('reports the missing stable even when the newest prerelease is present', () => {
    const published = [release('v4.7.0', '2026-12-09'), { ...release('v4.8.0-rc.1', '2026-12-28'), prerelease: true }];
    expect(staleRelease(snapshot('v4.8.0-rc.1'), published)?.tag_name).toBe('v4.7.0');
  });

  test('fails visibly when GitHub lists no published release', () => {
    expect(() => staleRelease(snapshot('v4.7.0'), [])).toThrow(/no published releases/);
  });
});

describe('fetchPublishedReleases', () => {
  test('ignores drafts, unpublished entries and foreign URLs', async () => {
    const foreign = { ...release('v9.0.0', '2026-12-30T00:00:00Z'), html_url: 'https://example.com/v9.0.0' };
    const entries = [release('v4.7.0', '2026-12-09T00:00:00Z'), release('v4.8.0', null), release('v4.9.0', '2026-12-29T00:00:00Z', true), foreign];
    const published = await fetchPublishedReleases(respondWith(entries));
    expect(published.map(entry => entry.tag_name)).toEqual(['v4.7.0']);
  });

  test('skips a full page of tool releases before collecting desktop versions', async () => {
    const date = '2026-12-09T00:00:00Z';
    const published = await fetchPublishedReleases(async url => {
      const page = new URL(url).searchParams.get('page');
      const tag = page === '1' ? 'tools-v' : 'v';
      const entries = Array.from({ length: 5 }, (_, index) => release(`${tag}1.0.${index}`, date));
      return Response.json(entries, { headers: { link: page === '1' ? '<unused>; rel="next"' : '' } });
    });
    expect(published.map(entry => entry.tag_name)).toEqual(['v1.0.0', 'v1.0.1', 'v1.0.2', 'v1.0.3', 'v1.0.4']);
  });

  test('reserves the official stable and most recent RC across pages of newer previews', async () => {
    const previews = Array.from({ length: 6 }, (_, i) => ({
      ...release(`v4.9.0-alpha.${6 - i}`, `2026-12-${28 - i}`), prerelease: true,
    }));
    const stable = release('v4.7.0', '2026-12-09');
    const otherStable = release('v4.7.1', '2026-12-10');
    const rc = { ...release('v4.8.0-rc.2', '2026-12-21'), prerelease: true };
    const olderRc = { ...release('v4.8.0-rc.1', '2026-12-20'), prerelease: true };
    const published = await fetchPublishedReleases(async url => {
      if (url.endsWith('/latest')) return Response.json(stable);
      if (url.endsWith('page=1')) return Response.json(previews, { headers: { link: '<unused>; rel="next"' } });
      return Response.json([otherStable, stable, olderRc, rc]);
    });
    expect(published.map(entry => entry.tag_name)).toEqual([
      'v4.7.0', 'v4.8.0-rc.2', 'v4.9.0-alpha.6', 'v4.9.0-alpha.5', 'v4.9.0-alpha.4',
    ]);
  });

  test('falls back to the latest dated desktop stable when Latest is unavailable or a tool', async () => {
    const stable = release('v4.7.0', '2026-12-09');
    const candidate = { ...release('v4.8.0-rc.1', '2026-12-20'), prerelease: true };
    const listed = [candidate, release('v4.6.0', '2026-12-07'), stable, candidate];
    for (const fallback of [new Response(null, { status: 404 }), Response.json(release('tools-v1.0.0', '2026-12-21'))]) {
      const published = await fetchPublishedReleases(async url => url.endsWith('/latest') ? fallback : Response.json(listed));
      expect(published.map(entry => entry.tag_name)).toEqual(['v4.7.0', 'v4.8.0-rc.1', 'v4.6.0']);
    }
  });

  test('fails instead of passing when the GitHub API is unavailable', async () => {
    await expect(fetchPublishedReleases(respondWith({ message: 'rate limited' }, 403))).rejects.toThrow('GitHub releases: 403');
  });
});

describe('installerPlatform', () => {
  for (const brand of ['TikTools', 'RemakeLive-Studio']) {
    test(`classifies Windows and Linux downloads from ${brand}`, () => {
      const prefix = `${brand}-4.8.0-rc.2-`;
      expect(installerPlatform(prefix + 'windows-x86_64-installer.exe')).toBe('windows');
      expect(installerPlatform(prefix + 'windows-x86_64.zip')).toBe('windows');
      expect(installerPlatform(prefix + 'linux-x86_64-installer.deb')).toBe('linux');
      expect(installerPlatform(prefix + 'linux-x86_64.tar.gz')).toBe('linux');
      expect(installerPlatform(prefix + 'x86_64-installer.AppImage')).toBe('linux');
      expect(installerPlatform(prefix + 'linux-x86_64-installer.AppImage')).toBe('linux');
      expect(installerPlatform(prefix + 'x86_64-installer.AppImage.sig')).toBeUndefined();
    });
  }
  test('keeps the SDK, crates and checksums outside the installer list', () => {
    for (const file of ['tiktools-sdk-4.8.0.tar.gz', 'tiktools-rust-docs-4.8.0.tar.gz', 'tiktools-aggregation-4.8.0.crate', 'SHA256SUMS.txt']) {
      expect(installerPlatform(file)).toBeUndefined();
    }
  });
});
