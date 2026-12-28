import type { DocLocale } from '../locales.ts';

export const product = 'RemakeLive Studio';
const ogLocale: Record<DocLocale, string> = { en: 'en_US', es: 'es_ES', pt: 'pt_BR', fr: 'fr_FR', zh: 'zh_CN', ja: 'ja_JP' };

type SocialTag = { property: string; content: string } | { name: string; content: string };

// The landing build and VizePress both escape these attributes when rendering HTML.
export function socialMetadata(
  siteUrl: string, title: string, description: string, url: string, locale: DocLocale, type: 'website' | 'article' = 'website',
): SocialTag[] {
  const image = new URL('social/remakelive-studio.png', siteUrl).href;
  return [
    { property: 'og:site_name', content: product },
    { property: 'og:type', content: type },
    { property: 'og:locale', content: ogLocale[locale] },
    { property: 'og:url', content: url },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: product },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    { name: 'twitter:image:alt', content: product },
  ];
}
