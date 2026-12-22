import { docLocales as locales, documentLocale } from '../docs/locales.ts';
import { landingContent } from './src/content.ts';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import vize from '@vizejs/vite-plugin';
import { siteConfig } from '../scripts/lib/site-config.ts';

const root = resolve(import.meta.dirname);

/** Landing-only build published under /landing/ of the same domain; docs stay in ../docs. */
export default defineConfig({
  root,
  base: `${siteConfig().base}landing/`,
  plugins: [vize(), {
    name: 'landing-meta',
    transformIndexHtml(html) {
      const locale = documentLocale(html.match(/<html lang="([^"]+)"/)?.[1] ?? 'en');
      const copy = landingContent[locale];
      const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
      return html.replace('__SITE_URL__', siteConfig().url)
        .replace('__TITLE__', escape(`${copy.title} ${copy.accent}`))
        .replace('__SUMMARY__', escape(copy.subtitle));
    },
  }],
  resolve: {
    alias: [{ find: /^@remakelive\/vizepress$/, replacement: resolve(root, 'src/vizepress-shim.ts') }],
  },
  build: {
    outDir: resolve(root, '../dist/landing'),
    emptyOutDir: true,
    assetsDir: 'landing-assets',
    rollupOptions: {
      input: Object.fromEntries([
        ['main', resolve(root, 'index.html')],
        ...locales.map((locale) => [locale, resolve(root, locale, 'index.html')] as const),
      ]),
    },
  },
});
