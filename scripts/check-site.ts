import { siteIcon, socialImage } from '../docs/scripts/social.ts';
import { docLocales, localizedDocumentPath } from '../docs/locales.ts';
import { landingPath } from '../landing/src/links.ts';
import { resolve } from 'node:path';
import { sourceCommit } from './lib/git-tools.ts';
import { pagesRedirect, siteConfig } from './lib/site-config.ts';
import { loadSiteArtifact, ownerManifestPath } from './publish-site.ts';

const root = resolve(import.meta.dirname, '..');
const dirty = process.env.TIKTOOLS_SITE_ALLOW_DIRTY === '1';
const site = siteConfig();
const expectedCommit = dirty ? undefined : sourceCommit(root);
const artifact = await loadSiteArtifact(
  resolve(root, 'dist/site'),
  site.base,
  expectedCommit,
  ownerManifestPath('site'),
  'site',
);
for (const path of ['', 'docs/', 'landing/', ...docLocales.flatMap(locale => [`${locale}/`, `landing/${locale}/`])]) {
  if (!artifact.files.has(`${path}index.html`)) throw new Error(`Missing entry: ${path}index.html`);
}

const decode = (path: string) => new TextDecoder().decode(artifact.files.get(path));
if (!artifact.files.has(siteIcon)) throw new Error('Missing site icon');
for (const locale of docLocales) {
  const image = artifact.files.get(socialImage(locale));
  if (!image || image[0] !== 0xff || image[1] !== 0xd8) throw new Error('Missing JPEG for ' + locale);
}
const xml = decode('sitemap.xml');
if (xml.includes('<lastmod>')) throw new Error('Site builds do not have reliable page modification dates.');
const entries = new Map<string, string>();
for (const [entry, url] of xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g)) {
  if (!url || entries.has(url)) throw new Error(`Invalid or duplicate sitemap entry: ${url}`);
  entries.set(url, entry);
}

const descriptions = new Set<string>();
const redirect = pagesRedirect(site);
for (const path of artifact.files.keys()) {
  if (!path.endsWith('.html')) continue;
  const html = decode(path);
  const head = html.slice(0, html.indexOf('</head>'));
  if (path === '404.html') {
    if (!head.includes('<meta name="robots" content="noindex">')) throw new Error('404 must be excluded from indexing.');
    continue;
  }
  if (redirect && !head.includes('<head>' + redirect)) throw new Error(`Missing Pages redirect in ${path}`);
  const route = path.replace(/(^|\/)index\.html$/, '$1');
  const alias = route === 'landing/' || route === 'landing/en/';
  const canonical = new URL(alias ? '' : route, site.url).href;
  if (!head.includes(`<link rel="canonical" href="${canonical}">`) || head.match(/<link rel="canonical"/g)?.length !== 1) {
    throw new Error(`Expected a single canonical URL in ${path}: ${canonical}`);
  }
  const language = head.match(/<html[^>]+lang="([^"]+)"/)?.[1];
  const locale = docLocales.find(lang => lang === language);
  if (!locale) throw new Error(`Missing or unsupported language in ${path}`);
  const image = socialImage(locale);
  const description = head.match(/<meta name="description" content="([^"]+)">/)?.[1];
  if (!description || !head.includes(`<meta property="og:url" content="${canonical}">`)
    || !head.includes(`<meta property="og:image" content="${site.url}${image}">`)
    || !head.includes(`<meta name="twitter:image" content="${site.url}${image}">`)
    || !head.includes('<meta property="og:image:type" content="image/jpeg">')
    || !head.includes(`href="${site.base}${siteIcon}"`)
    || !head.includes('<meta name="twitter:card" content="summary_large_image">')
    || head.includes('content="noindex"')) throw new Error(`Invalid search metadata in ${path}`);
  if (alias) continue;
  if (descriptions.has(description)) throw new Error(`Duplicate description in ${path}`);
  descriptions.add(description);

  const entry = entries.get(canonical);
  if (!entry) throw new Error(`Missing sitemap entry for ${path}`);
  const languageCount = docLocales.length + 1;
  if (entry.match(/<xhtml:link /g)?.length !== languageCount || head.match(/<link rel="alternate" hreflang=/g)?.length !== languageCount) {
    throw new Error(`Expected one alternate per language plus x-default for ${path}`);
  }
  entries.delete(canonical);
  const landing = route === '' || route.startsWith('landing/');
  const tail = localizedDocumentPath(route)?.tail ?? '';
  const fallback = landing ? '' : tail ? `en/${tail}` : 'docs/';
  for (const lang of [...docLocales, 'x-default']) {
    const target = lang === 'x-default' ? fallback : landing ? landingPath(lang) : `${lang}/${tail}`;
    const link = `rel="alternate" hreflang="${lang}" href="${site.url}${target}"`;
    if (!head.includes(`<link ${link}>`) || !entry.includes(`<xhtml:link ${link}/>`)) {
      throw new Error(`Invalid ${lang} alternate for ${path}`);
    }
    if (!artifact.files.has(target.endsWith('.html') ? target : `${target}index.html`)) {
      throw new Error(`Broken ${lang} alternate for ${path}: ${target}`);
    }
  }
}
if (entries.size) throw new Error(`Unexpected sitemap entries: ${[...entries.keys()].join(', ')}`);
console.log(`Checked ${artifact.files.size} files and ${descriptions.size} canonical pages against ${ownerManifestPath('site')}.`);
