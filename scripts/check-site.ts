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
if (!artifact.files.has('index.html')) throw new Error('Assembled site is missing the docs root index.html.');
if (!artifact.files.has('en/index.html')) throw new Error('Assembled site is missing the en docs home.');
if (!artifact.files.has('landing/index.html')) throw new Error('Assembled site is missing the landing index.html.');
if (!artifact.files.has('landing/en/index.html')) throw new Error('Assembled site is missing the en landing page.');
console.log(`Checked ${artifact.files.size} site files against ${ownerManifestPath('site')}.`);
