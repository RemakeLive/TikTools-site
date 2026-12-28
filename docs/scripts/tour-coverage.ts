import type { TutorialSceneRow } from '@remakelive/ui';
import { createMarkdownRenderer } from '@remakelive/vizepress';
import { contentRoot, type Article } from './content.ts';
import { docLocales } from '../locales.ts';
import { demoTutorialIds } from '../.vizepress/theme/demo/catalog.ts';

export function tourCoverageErrors(embedded: ReadonlyMap<string, ReadonlySet<string>>): string[] {
  const errors: string[] = [];
  for (const locale of docLocales) {
    const ids = embedded.get(locale);
    for (const id of demoTutorialIds) {
      if (!ids?.has(id)) errors.push(`${locale}: guided tour ${id} is not embedded in any article (add a <TourFrame id="${id}">)`);
    }
  }
  return errors;
}

interface WalkthroughCatalog {
  hosted: readonly string[];
  framed: ReadonlyMap<string, ReadonlySet<string>>;
  registry: Record<string, { steps: readonly { id: string }[] }>;
  scenes: Record<string, Record<string, Record<string, unknown>>>;
}

const kinds = {
  field: true, search: true, select: true, toggle: true, check: true, button: true,
  code: true, metric: true, chart: true, success: true,
} satisfies Record<TutorialSceneRow['kind'], true>;

function validRow(row: unknown): row is TutorialSceneRow {
  return !!row && typeof row === 'object'
    && 'kind' in row && typeof row.kind === 'string' && Object.hasOwn(kinds, row.kind)
    && 'value' in row && typeof row.value === 'string' && !!row.value.trim()
    && (!('label' in row) || (typeof row.label === 'string' && !!row.label.trim()))
    && (!('active' in row) || typeof row.active === 'boolean');
}

function* walkthroughTags(md: Awaited<ReturnType<typeof createMarkdownRenderer>>, body: string) {
  // Markdown owns escaping, inline code, indented examples and both types of code fence.
  const tokens = md.parse(body, {}).flatMap(token => token.children ?? [token]);
  for (const token of tokens) {
    if (token.type !== 'html_inline' && token.type !== 'html_block') continue;
    const html = token.content.replace(/<!--[\s\S]*?-->/g, '');
    for (const [tag] of html.matchAll(/<GuideWalkthrough(?=[\s/>])[^>]*>/g)) {
      yield tag;
    }
  }
}

export async function walkthroughErrors(articles: readonly Pick<Article, 'relativePath' | 'body'>[],
  { hosted, framed, registry, scenes }: WalkthroughCatalog): Promise<string[]> {
  const errors: string[] = [];
  const userGuides = new Map<string, Set<string>>();
  const used = new Set(hosted);
  for (const ids of framed.values()) for (const id of ids) used.add(id);
  const md = await createMarkdownRenderer(contentRoot);
  for (const { relativePath, body } of articles) {
    if (!body.includes('<GuideWalkthrough')) continue;
    const [locale, area] = relativePath.split('/');
    for (const tag of walkthroughTags(md, body)) {
      const ids = tag.match(/\sids\s*=\s*(["'])(.*?)\1/s)?.[2]?.trim().split(/\s+/);
      if (!ids?.[0]) {
        errors.push(`${relativePath}: GuideWalkthrough needs a nonempty static ids attribute`);
        continue;
      }
      const group = new Set<string>();
      for (const id of ids) {
        if (group.has(id)) errors.push(`${relativePath}: duplicate GuideWalkthrough id ${id}`);
        group.add(id);
        if (!Object.hasOwn(registry, id)) {
          errors.push(`${relativePath}: unknown GuideWalkthrough id ${id}`);
          continue;
        }
        used.add(id);
        if (locale && area === 'user') userGuides.set(locale, (userGuides.get(locale) ?? new Set()).add(id));
      }
    }
  }
  for (const locale of docLocales) {
    for (const id of hosted) {
      if (!userGuides.get(locale)?.has(id)) errors.push(`${locale}: hosted guide ${id} needs a GuideWalkthrough in user docs`);
    }
    for (const id of used) {
      const steps = registry[id]?.steps;
      if (!steps?.length) {
        errors.push(`${locale}: guide ${id} has no steps`);
        continue;
      }
      for (const { id: step } of steps) {
        const rows = scenes?.[locale]?.[id]?.[step];
        const path = `tourScenes.${locale}.${id}.${step}`;
        if (!Array.isArray(rows) || !rows.length || !rows.every(validRow)) {
          errors.push(`${path}: expected a nonempty array of translated example rows`);
        } else if (rows.filter(row => row.active).length !== 1) {
          errors.push(`${path}: expected exactly one active row`);
        }
      }
    }
  }
  return errors;
}
