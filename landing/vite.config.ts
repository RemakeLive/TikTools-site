import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import vize from '@vizejs/vite-plugin';
import { siteConfig } from '../scripts/lib/site-config.ts';

const root = resolve(import.meta.dirname);
const locales = ['en', 'es', 'pt', 'fr', 'zh', 'ja'];

/** Landing-only build published under /landing/ of the same domain; docs stay in ../docs. */
export default defineConfig({
  root,
  base: `${siteConfig().base}landing/`,
  plugins: [vize()],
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
