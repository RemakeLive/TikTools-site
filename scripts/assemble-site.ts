import { siteIcon } from '../docs/scripts/social.ts';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { sha256File, walkFiles } from './lib/fs-artifacts.ts';
import { sourceCommit as gitSourceCommit, workingTreeDirty } from './lib/git-tools.ts';
import { pagesRedirect, siteConfig } from './lib/site-config.ts';
import { ownerManifestPath } from './publish-site.ts';

const root = resolve(import.meta.dirname, '..');
const output = resolve(root, 'dist/site');
const config = siteConfig();
const sourceCommit = gitSourceCommit(root);
// The release snapshot refreshes inside the site workflow by design (see build-provenance.ts).
const dirty = workingTreeDirty(root, ['docs/experience/releases.json']);
if (dirty && process.env.TIKTOOLS_SITE_ALLOW_DIRTY !== '1') throw new Error('Commit the site source before assembling an artifact, or set TIKTOOLS_SITE_ALLOW_DIRTY=1 for a local preview.');
await readFile(resolve(root, 'dist/docs/docs/index.html'));
await readFile(resolve(root, 'dist/landing/index.html'));
await readFile(resolve(root, 'dist/landing/en/index.html'));
const info = JSON.parse(await readFile(resolve(root, 'dist/docs/.build-info.json'), 'utf8')) as { sourceCommit: string; base: string; dirty: boolean; kind: string };
if (info.sourceCommit !== sourceCommit || info.base !== config.base || info.kind !== 'docs' || (!dirty && info.dirty)) throw new Error('Rebuild docs: its source revision or deployment base differs from this assembly.');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
// Reserve the root and the entire landing namespace before copying docs.
const docs = resolve(root, 'dist/docs');
for (const file of await walkFiles(docs)) {
  const path = relative(docs, file).replaceAll('\\', '/');
  if (path === 'index.html' || path.startsWith('landing/')) throw new Error(`Docs output overlaps landing: ${path}`);
}
await cp(docs, output, { recursive: true });
await cp(resolve(root, 'design/signal.svg'), resolve(output, siteIcon));
await cp(resolve(root, 'dist/landing'), resolve(output, 'landing'), { recursive: true, force: false, errorOnExist: true });
await cp(resolve(output, 'landing/index.html'), resolve(output, 'index.html'), { force: false, errorOnExist: true });
// Build from the published HTML. VizePress has no landing pages and a shallow
// checkout cannot supply reliable per-page modification dates.
const entries: string[] = [];
const redirect = pagesRedirect(config);
for (const file of (await walkFiles(output)).sort()) {
  const path = relative(output, file).replaceAll('\\', '/');
  if (!path.endsWith('.html') || path === '404.html') continue;
  const html = await readFile(file, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const canonical = head.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  if (!canonical) throw new Error(`Missing canonical URL in ${path}`);
  if (redirect) {
    if (!head.includes('<head>')) throw new Error(`Missing head in ${path}`);
    await writeFile(file, html.replace('<head>', '<head>' + redirect));
  }
  if (canonical !== new URL(path.replace(/(^|\/)index\.html$/, '$1'), config.url).href) {
    // /landing/ and /landing/en/ remain usable, but only the root is indexed.
    if (path === 'landing/index.html' || path === 'landing/en/index.html') continue;
    throw new Error(`Unexpected canonical URL in ${path}: ${canonical}`);
  }
  const alternates = [...head.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)]
    .map(([, lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`);
  entries.push(`  <url>\n    <loc>${canonical}</loc>\n${alternates.join('\n')}\n  </url>`);
}
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ...entries, '</urlset>', '',
].join('\n');
await writeFile(resolve(output, 'sitemap.xml'), sitemap);
const manifest: Record<string, string> = {};
for (const path of (await walkFiles(output)).sort()) {
  manifest[relative(output, path).replaceAll('\\', '/')] = await sha256File(path);
}
const manifestName = ownerManifestPath('site');
await writeFile(resolve(output, manifestName), `${JSON.stringify({ version: 1, owner: 'site', sourceCommit, dirty, base: config.base, files: manifest }, null, 2)}\n`);
console.log(`Assembled ${Object.keys(manifest).length} files from ${sourceCommit}${dirty ? ' (local dirty preview)' : ''} into dist/site.`);
