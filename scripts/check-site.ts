import { docLocales } from '../docs/locales.ts';
import { resolve } from 'node:path';
import { sourceCommit } from './lib/git-tools.ts';
import { siteConfig } from './lib/site-config.ts';
import { loadSiteArtifact, ownerManifestPath } from './publish-site.ts';

const root = resolve(import.meta.dirname, '..');
const dirty = process.env.TIKTOOLS_SITE_ALLOW_DIRTY === '1';
const expectedCommit = dirty ? undefined : sourceCommit(root);
const artifact = await loadSiteArtifact(
  resolve(root, 'dist/site'),
  siteConfig().base,
  expectedCommit,
  ownerManifestPath('site'),
  'site',
);
for (const path of ['', 'docs/', 'landing/', ...docLocales.flatMap(locale => [`${locale}/`, `landing/${locale}/`])]) {
  if (!artifact.files.has(`${path}index.html`)) throw new Error(`Missing entry: ${path}index.html`);
}
console.log(`Checked ${artifact.files.size} site files against ${ownerManifestPath('site')}.`);
