import { createHash } from 'node:crypto';
import { access, readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { contentRoot, metadataErrors, readArticles } from './content.ts';
import { parseDemoOptions } from '../.vizepress/theme/demo/scenarios.ts';
import { demoTourScenarios, tourModules, tourRegistry, tourScenes, type DemoTourId } from '../.vizepress/theme/demo/catalog.ts';
import { tourCoverageErrors, walkthroughErrors } from './tour-coverage.ts';

const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

/** The pinned api/v1 snapshot must match the hashes the app published with it. */
async function verifySiteSnapshot(): Promise<void> {
  const contracts = resolve(import.meta.dirname, '../contracts');
  const provenance = JSON.parse(await readFile(join(contracts, 'api-provenance.json'), 'utf8')) as { files: Record<string, string> };
  for (const [relative, expected] of Object.entries(provenance.files)) {
    const local = relative === 'v1/site-api.json' ? 'site-api.json' : relative.replace(/^v1\/contracts\//, '');
    if (sha256(await readFile(join(contracts, local))) !== expected) {
      throw new Error(`Pinned site snapshot is stale: ${local}. Regenerate api/v1 in remakelive-studio and copy it into docs/contracts/.`);
    }
  }
  const appProvenance = JSON.parse(await readFile(join(contracts, 'provenance.json'), 'utf8')) as { schemaSha256: string };
  if (appProvenance.schemaSha256 !== sha256(await readFile(join(contracts, 'control-api.json')))) {
    throw new Error('Pinned control-api.json does not match its app provenance schemaSha256.');
  }
}

const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--content-only')) throw new Error('usage: bun docs/scripts/check.ts [--content-only]');
await verifySiteSnapshot();
const articles = await readArticles();
const errors = metadataErrors(articles);
// Compare runnable examples with the app snapshot, including translated
// CLI commands, processor subscriptions and inline rule triggers.
const eventSchema = JSON.parse(await readFile(resolve(import.meta.dirname,
  '../contracts/automation-events.schema.json'), 'utf8'));
const published = new Set(eventSchema['x-event-catalog'].events.map((entry: { id: string }) => entry.id));
const exampleTrigger = /(?:--(?:event-type|trigger)\s+|["']?(?:trigger|eventType|eventTypes)["']?\s*:\s*\[?\s*|\x60)["']?((?:live|tiktok)\.[a-z_]+)\b/g;
function checkEventExamples(source: string, file: string) {
  for (const [, topic] of source.matchAll(exampleTrigger)) {
    if (!topic) continue;
    const canonical = topic.replace(/^tiktok\./, 'live.');
    if (!published.has(topic) && published.has(canonical)) {
      errors.push(file + ' uses a retired LIVE trigger. Use ' + canonical + ' instead.');
    }
  }
}
checkEventExamples(await readFile(resolve(import.meta.dirname, '../examples/change-review.vue'), 'utf8'), 'change-review.vue');
const byPath = new Map(articles.map((article) => [article.path, article]));
const embeddedTours = new Map<string, Set<string>>();
let internalLinks = 0;
let externalLinks = 0;
for (const article of articles) {
  checkEventExamples(article.source, article.relativePath);
  for (const frame of article.source.matchAll(/<DemoFrame\s+([^>]+)\/?\s*>/g)) {
    const attributes = new Map([...frame[1]!.matchAll(/([a-z]+)="([^"]*)"/g)].map((match) => [match[1]!, match[2]!]));
    if (!attributes.get('title')) errors.push(`${article.relativePath}: demo iframe needs an accessible title`);
    const parameters = new URLSearchParams([...attributes].filter(([key]) => key !== 'title' && key !== 'panel'));
    if (attributes.has('panel')) parameters.set('embed', attributes.get('panel')!);
    try { parseDemoOptions(parameters.toString()); } catch { errors.push(`${article.relativePath}: invalid DemoFrame parameters`); }
  }
  for (const frame of article.source.matchAll(/<TourFrame\s+([^>]+)\/?\s*>/g)) {
    const attributes = new Map([...frame[1]!.matchAll(/([a-z]+)="([^"]*)"/g)].map((match) => [match[1]!, match[2]!]));
    const id = attributes.get('id') as DemoTourId | undefined;
    if (!attributes.get('title')) errors.push(`${article.relativePath}: tour iframe needs an accessible title`);
    if (!id || !Object.hasOwn(demoTourScenarios, id)) { errors.push(`${article.relativePath}: unknown or unsupported TourFrame id`); continue; }
    const locale = article.relativePath.split('/')[0] ?? '';
    embeddedTours.set(locale, (embeddedTours.get(locale) ?? new Set()).add(id));
    const parameters = new URLSearchParams({ scenario: demoTourScenarios[id]!, tour: id });
    if (attributes.get('locale')) parameters.set('locale', attributes.get('locale')!);
    try { parseDemoOptions(parameters.toString()); } catch { errors.push(`${article.relativePath}: invalid TourFrame parameters`); }
  }
  for (const link of article.links) {
    if (/^(https?:|mailto:)/.test(link.target)) {
      externalLinks += 1;
      // All public articles, including versioned release notes, use the current owner.
      const staleOwnerLink = /(?:github\.com\/(?:nglmercer|memelser)\/(?:TikTools-app|remakelive-studio)|(?:nglmercer|memelser)\.github\.io\/(?:TikTools-app|remakelive-studio))/.test(link.target);
      if (staleOwnerLink) errors.push(`${article.relativePath}: link points to a previous RemakeLive Studio owner: ${link.target}`);
      continue;
    }
    if (link.target.startsWith('/demo/')) { try { parseDemoOptions(new URL(link.target, 'https://site.invalid').search); } catch { errors.push(`${article.relativePath}: invalid demo URL`); } continue; }
    let pathname: string;
    let anchor: string;
    try {
      const [raw = '', hash = ''] = link.target.split('#', 2);
      pathname = decodeURIComponent(raw.split('?')[0] ?? '');
      anchor = decodeURIComponent(hash);
    } catch { errors.push(`${article.relativePath}: invalid link encoding ${link.target}`); continue; }
    let target = pathname ? resolve(pathname.startsWith('/') ? contentRoot : dirname(article.path), pathname.replace(/^\//, '')) : article.path;
    if (pathname.endsWith('/')) target = resolve(target, 'index.md');
    else if (target.endsWith('.html')) target = target.slice(0, -5) + '.md';
    if (link.image && pathname.startsWith('/')) target = resolve(contentRoot, 'public', pathname.slice(1));
    try { await access(target); } catch { errors.push(`${article.relativePath}: missing link/image ${link.target}`); continue; }
    if (anchor && byPath.has(target)) {
      const destination = byPath.get(target)!;
      const explicit = [...destination.source.matchAll(/<(?:a|span)[^>]*\bid=["']([^"']+)["']/g)].map((match) => match[1]);
      if (!destination.headings.some((heading) => heading.id === anchor) && !explicit.includes(anchor)) errors.push(`${article.relativePath}: missing anchor ${link.target}`);
    }
    internalLinks += 1;
  }
}
// Every tour the in-app catalog offers in the demo must also be explained in the docs, in every language.
errors.push(...tourCoverageErrors(embeddedTours));
errors.push(...await walkthroughErrors(articles, {
  hosted: tourModules.filter(module => module.hosted).map(module => module.id),
  registry: tourRegistry,
  scenes: tourScenes,
  framed: embeddedTours,
}));
// The historical docs-migration provenance (inventory.json/migration-map.json)
// is kept as a record; its validator asserted app-root legacy files that do
// not exist in this repo, so it is not part of the site check anymore.
if (errors.length) throw new Error(`Documentation validation failed:\n${errors.map((error) => `- ${error}`).join('\n')}`);
console.log(`Checked ${articles.length} public articles, ${internalLinks} internal links/images and inventoried ${externalLinks} external links.`);
