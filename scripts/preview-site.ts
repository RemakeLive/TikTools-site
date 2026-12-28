import { resolve } from 'node:path';
import { serveStaticFiles } from './lib/static-server.ts';
import { siteConfig } from './lib/site-config.ts';

const { base } = siteConfig();
const port = Number(process.env.TIKTOOLS_SITE_PORT ?? 4173);
const server = await serveStaticFiles({
  root: resolve(import.meta.dirname, '../dist/site'),
  base,
  port,
  redirectRootToBase: true,
  // Match Pages for public static assets. Sandboxed module and font requests
  // have an opaque origin and require anonymous CORS even on loopback.
  headers: { 'access-control-allow-origin': '*' },
});
console.log(`RemakeLive Studio site preview: http://${server.hostname}:${server.port}${base}`);
