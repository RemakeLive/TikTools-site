import { expect, test } from 'bun:test';
import { runInNewContext } from 'node:vm';
import { pagesRedirect, siteConfig } from '../../scripts/lib/site-config.ts';

const site = siteConfig({});

test('public links and assets use the short base while publication targets the existing Pages repository', () => {
  expect(site.base).toBe('/studio/');
  expect(site.url).toBe('https://remakelive.stream/studio/');
  expect(site.pagesUrl).toBe('https://remakelive.github.io/remakelive-studio/');
  const preview = siteConfig({ TIKTOOLS_SITE_BASE: '/preview', TIKTOOLS_SITE_ORIGIN: 'http://localhost:4173' });
  expect(preview.url).toBe('http://localhost:4173/preview/');
  expect(preview.pagesUrl).toBe(site.pagesUrl);
  expect(pagesRedirect(preview)).toBe('');
});

function redirectFrom(href: string) {
  const script = pagesRedirect(site).replace('<script>', '').replace('</script>', '');
  const visits: string[] = [];
  runInNewContext(script, { location: { href, replace: (target: string) => visits.push(target) } });
  return visits;
}

test('old Pages links keep locale, query and fragment on the public host', () => {
  const guide = 'es/user/live/feed.html?query=chat%20live#filtros';
  expect(redirectFrom(site.pagesUrl)).toEqual([site.url]);
  expect(redirectFrom(site.pagesUrl + guide)).toEqual([site.url + guide]);
});

test('no redirect from the canonical host, another project, or the local preview', () => {
  expect(redirectFrom(site.url)).toEqual([]);
  expect(redirectFrom('https://remakelive.github.io/remakelive-studio-site/')).toEqual([]);
  expect(redirectFrom('http://localhost:4173/studio/')).toEqual([]);
});
