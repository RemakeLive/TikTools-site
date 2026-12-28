import { expect, test } from 'bun:test';
import { docLocales } from '../locales.ts';
import { demoTutorialIds } from '../.vizepress/theme/demo/catalog.ts';
import { tourCoverageErrors, walkthroughErrors } from './tour-coverage.ts';

const complete = () => new Map(docLocales.map(locale => [locale, new Set(demoTutorialIds)]));

test('accepts every demo tour in every language', () => {
  expect(tourCoverageErrors(complete())).toEqual([]);
});

test('reports every missing ID when the last embed disappears from a language', () => {
  const embedded = complete();
  embedded.delete('ja');
  const errors = tourCoverageErrors(embedded);
  expect(errors).toHaveLength(demoTutorialIds.length);
  for (const id of demoTutorialIds) {
    expect(errors).toContainEqual(expect.stringContaining(`ja: guided tour ${id} `));
  }
});

test('reports just the missing tour and its language', () => {
  const embedded = complete();
  const [id] = demoTutorialIds;
  if (!id) throw new Error('Expected a demo tour');
  embedded.get('fr')?.delete(id);
  expect(tourCoverageErrors(embedded)).toEqual([expect.stringContaining(`fr: guided tour ${id} `)]);
});

function walkthroughs() {
  const step = { steps: [{ id: 'open' }] };
  const rows = [{ kind: 'button', value: 'RemakeLive Studio', active: true }];
  const articles = docLocales.map(locale => ({
    relativePath: `${locale}/user/live.md`,
    body: '<GuideWalkthrough ids="  feed \n web  " />\n\n<GuideWalkthrough ids=\'web\' />',
  }));
  const scenes = Object.fromEntries(docLocales.map(locale => [locale, {
    web: { open: rows }, feed: { open: rows }, demo: { open: rows },
  }]));
  const catalog = {
    hosted: ['web', 'feed'],
    framed: new Map([['en', new Set(['demo', 'feed'])]]),
    registry: { web: step, feed: step, demo: step }, scenes,
  };
  return { articles, catalog };
}

test('groups allow whitespace and can repeat IDs across different walkthroughs', async () => {
  const { articles, catalog } = walkthroughs();
  expect(await walkthroughErrors(articles, catalog)).toEqual([]);
});

test('developer examples, framed tours and Markdown code do not cover hosted guides', async () => {
  const { articles, catalog } = walkthroughs();
  const relativePath = 'en/user/live.md';
  const body = [
    '<GuideWalkthrough ids="web" />',
    '```vue\n<GuideWalkthrough ids="feed" />\n```',
    '~~~vue\n<GuideWalkthrough ids="unknown" />\n~~~',
    '`<GuideWalkthrough ids="feed" />`',
    '<!-- <GuideWalkthrough ids="feed" /> -->',
  ].join('\n\n');
  const example = articles.find(article => article.relativePath === relativePath);
  if (!example) throw new Error('Missing example');
  example.relativePath = 'en/developer/live.md';
  articles.push({ relativePath, body });
  expect(await walkthroughErrors(articles, catalog)).toEqual([
    expect.stringContaining('en: hosted guide feed'),
  ]);
});

test('walkthroughs reject empty, dynamic, unknown and repeated IDs within a group', async () => {
  const { articles, catalog } = walkthroughs();
  articles.push({
    relativePath: 'en/developer/demo.md',
    body: '<GuideWalkthrough ids=" " />\n\n<GuideWalkthrough :ids="names" />\n\n<GuideWalkthrough ids="web web missing" />',
  });
  expect(await walkthroughErrors(articles, catalog)).toEqual([
    expect.stringContaining('nonempty static ids'), expect.stringContaining('nonempty static ids'),
    expect.stringContaining('duplicate GuideWalkthrough id web'), expect.stringContaining('unknown GuideWalkthrough id missing'),
  ]);
});

test('hosted and framed guides need a translated example and exactly one active row for each step', async () => {
  const { articles, catalog } = walkthroughs();
  const row = { kind: 'field', value: 'Ana', active: true };
  catalog.scenes.es = {
    web: { open: [{ ...row, value: ' ' }] },
    feed: { open: [{ ...row, active: false }] },
    demo: { open: [row, row] },
  };
  delete catalog.scenes.fr;
  const errors = await walkthroughErrors(articles, catalog);
  expect(errors).toHaveLength(6);
  expect(errors).toContainEqual(expect.stringContaining('es.web.open: expected a nonempty array'));
  expect(errors).toContainEqual(expect.stringContaining('es.feed.open: expected exactly one active row'));
  expect(errors).toContainEqual(expect.stringContaining('es.demo.open: expected exactly one active row'));
  expect(errors.filter(error => error.includes('fr.'))).toHaveLength(3);
});
