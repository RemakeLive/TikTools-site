import { expect, test } from 'bun:test';
import { docLocales } from '../locales.ts';
import { docMetadata, introduction } from '../.vizepress/metadata.ts';
import { guideDescriptions } from '../.vizepress/guide-descriptions.ts';
import { product } from './social.ts';

const site = 'https://example.org/subpath/';
const title = 'Conectar un canal';
const description = 'Busca un canal para ver el chat en directo.';

for (const [input, canonical, fallback] of [
  ['docs/index.md', 'docs/', 'docs/'],
  ['es/index.md', 'es/', 'docs/'],
  ['es/user/index.md', 'es/user/', 'en/user/'],
  ['es/user/live/feed.md', 'es/user/live/feed.html', 'en/user/live/feed.html'],
] as const) {
  test(`canonical and language alternates for ${input} use published paths`, () => {
    const links = docMetadata(site, input, title, description).filter(([tag]) => tag === 'link');
    expect(links).toHaveLength(docLocales.length + 3);
    expect(links).toContainEqual(['link', { rel: 'icon', type: 'image/svg+xml', href: '/subpath/social/signal.svg' }]);
    expect(links).toContainEqual(['link', { rel: 'canonical', href: site + canonical }]);
    expect(links).toContainEqual(['link', { rel: 'alternate', hreflang: 'x-default', href: site + fallback }]);
    for (const locale of docLocales) {
      const href = site + canonical.replace(/^[^/]+/, locale);
      expect(links).toContainEqual(['link', { rel: 'alternate', hreflang: locale, href }]);
    }
  });
}

test('social cards include the article language, description and matching image', () => {
  const tags = docMetadata(site, 'es/user/live/feed.md', title, description);
  expect(tags).toContainEqual(['meta', { property: 'og:type', content: 'article' }]);
  expect(tags).toContainEqual(['meta', { property: 'og:locale', content: 'es_ES' }]);
  expect(tags).toContainEqual(['meta', { property: 'og:title', content: title + ' | ' + product }]);
  expect(tags).toContainEqual(['meta', { name: 'twitter:description', content: description }]);
  expect(tags).toContainEqual(['meta', { name: 'twitter:image', content: site + 'social/remakelive-studio-es.jpg' }]);
  const home = docMetadata(site, 'en/index.md', product, description);
  expect(home).toContainEqual(['meta', { property: 'og:title', content: product }]);
});

test('article descriptions ignore frontmatter, heading, demo, code and markdown formatting', () => {
  const md = ['---', 'locale: en', '---', '# Intro', '<DemoFrame />', '```sh', 'bun ci', '```',
    'Use **Settings** and [connect](connection.md).', 'Details.'].join('\r\n');
  expect(introduction(md)).toBe('Use Settings and connect.');
  expect(introduction('This is a complete sentence in the introduction. ' + 'text '.repeat(40)))
    .toBe('This is a complete sentence in the introduction.');
});

test('each localized guide has a unique, concise description', () => {
  for (const locale of docLocales) {
    const descriptions = Object.values(guideDescriptions).map(copy => copy[locale]);
    expect(new Set(descriptions).size).toBe(descriptions.length);
    for (const value of descriptions) {
      expect(value.length).toBeGreaterThan(0);
      expect(value.length).toBeLessThanOrEqual(160);
    }
  }
});
