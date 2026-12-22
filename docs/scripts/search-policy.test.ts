import { expect, test } from 'bun:test';
import { indexableDocument } from './search-policy.ts';
test('search explicitly excludes historical, draft, internal and compatibility material', () => {
  const reviewed = { contentStatus: 'reviewed', audience: 'user', featureStatus: 'available' };
  expect(indexableDocument(reviewed)).toBe(true);
  for (const override of [{ featureStatus: 'historical' }, { contentStatus: 'draft' }, { audience: 'internal' }, { search: false }]) expect(indexableDocument({ ...reviewed, ...override })).toBe(false);
  expect(indexableDocument({})).toBe(false);
});

test('indexes included reference sections and tracks their dependencies', async () => {
  const { mkdtemp, rm, writeFile } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { createMarkdownRenderer } = await import('@remakelive/vizepress');
  const { renderDocSearch } = await import('./search-policy.ts');
  const directory = await mkdtemp(join(tmpdir(), 'tiktools-search-'));
  try {
    const first = await mkdtemp(join(directory, 'first-'));
    const second = await mkdtemp(join(directory, 'second-'));
    await writeFile(join(first, 'reference.md'), '## First reference\n\nFirst content.\n');
    await writeFile(join(second, 'reference.md'), '## Second reference\n\nSecond content.\n');
    const docs = await createMarkdownRenderer(first);
    const renderer = await createMarkdownRenderer(second);
    // Render only after creating both instances to catch shared mutable roots (#440).
    for (const [root, md, expected] of [[first, docs, 'First content.'], [second, renderer, 'Second content.']] as const) {
      const env = {
        path: join(root, 'guide.md'), relativePath: 'guide.md', cleanUrls: false,
        frontmatter: { contentStatus: 'reviewed' }, includes: [] as string[],
      };
      const html = await renderDocSearch('# Guide\n\n<!--@include: @/reference.md-->', env, md);
      expect(html).toContain(expected);
      expect(env.includes).toEqual([join(root, 'reference.md')]);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
