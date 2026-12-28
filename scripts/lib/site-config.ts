/** Shared deployment path for documentation, demo, assembly and previews. */
export function normalizeSiteBase(value: string): string {
  if (!value.startsWith('/') || value.includes('\\') || value.includes('?') || value.includes('#')) throw new Error('Site base must be an absolute URL path.');
  const parts = value.split('/').filter(Boolean);
  if (parts.some((part) => !/^[a-zA-Z0-9._~-]+$/.test(part) || part === '.' || part === '..')) throw new Error('Invalid site base segment.');
  return parts.length ? `/${parts.join('/')}/` : '/';
}

// Pages serves the repository path. The public domain proxies the shorter path to it.
export const pagesUrl = 'https://remakelive.github.io/remakelive-studio/';
export const publicBase = '/studio/';

export function siteConfig(env: Record<string, string | undefined> = process.env) {
  const base = normalizeSiteBase(env.TIKTOOLS_SITE_BASE ?? publicBase);
  const origin = new URL(env.TIKTOOLS_SITE_ORIGIN ?? 'https://remakelive.stream');
  if (origin.protocol !== 'https:' && origin.hostname !== '127.0.0.1' && origin.hostname !== 'localhost') throw new Error('Published site origin must use HTTPS.');
  if (origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) throw new Error('Site origin must not include a path or credentials.');
  return { base, pagesUrl, origin: origin.origin, url: new URL(base, origin).href };
}

/** The GitHub host has no /studio/ assets. Leave the public host and local previews alone. */
export function pagesRedirect(site: ReturnType<typeof siteConfig>): string {
  const published = siteConfig({});
  if (site.url !== published.url) return '';
  return `<script>if(location.href.startsWith("${pagesUrl}"))location.replace("${published.url}"+location.href.slice(${pagesUrl.length}))</script>`;
}
