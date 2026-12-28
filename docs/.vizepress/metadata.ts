import type { HeadConfig } from '@remakelive/vizepress';
import { docLocales, localizedDocumentPath, type DocLocale } from '../locales.ts';
import { product, siteIcon, socialMetadata } from '../scripts/social.ts';

/** Developer guides and release notes open with localized prose. Ignore snippets, demos and markup. */
export function introduction(source: string): string {
  const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').replace(/```[\s\S]*?```/g, '');
  const lead = body.split(/\r?\n/)
    .map(line => line.trim())
    .find(line => /^(?:\*\*|`)?[\p{Letter}\p{Number}]/u.test(line) && !/^\d+\./.test(line));
  if (!lead) return '';
  const plain = lead.replace(/<[^>]+>/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
  if (plain.length <= 160) return plain;
  const sentence = plain.slice(0, 160).match(/^.{32,158}[。！？]|^.{32,158}[.!?](?=\s)/u)?.[0];
  return sentence ?? plain.slice(0, 156).replace(/\s+\S{0,24}$/u, '') + '…';
}

export function docMetadata(siteUrl: string, path: string, title: string, description: string): HeadConfig[] {
  const route = path.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html');
  const localized = localizedDocumentPath(route);
  const tail = localized?.tail ?? '';
  const locale: DocLocale = localized?.locale ?? 'en';
  const url = new URL(route, siteUrl).href;
  const alternate = (lang: string, target: string): HeadConfig => [
    'link', { rel: 'alternate', hreflang: lang, href: new URL(target, siteUrl).href },
  ];
  return [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: new URL(siteIcon, siteUrl).pathname }],
    ['link', { rel: 'canonical', href: url }],
    ...docLocales.map(lang => alternate(lang, `${lang}/${tail}`)),
    alternate('x-default', tail ? `en/${tail}` : 'docs/'),
    ...socialMetadata(siteUrl, title.includes(product) ? title : `${title} | ${product}`, description, url, locale, tail ? 'article' : 'website')
      .map((attrs): HeadConfig => ['meta', attrs]),
  ];
}
