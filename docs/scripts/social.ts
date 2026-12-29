import type { DocLocale } from '../locales.ts';

export const product = 'RemakeLive Studio';
const ogLocale: Record<DocLocale, string> = { en: 'en_US', es: 'es_ES', pt: 'pt_BR', fr: 'fr_FR', zh: 'zh_CN', ja: 'ja_JP' };

export const cardCaptions: Record<DocLocale, string> = {
  en: 'Live chat, commands and overlay alerts',
  es: 'Chat, comandos y alertas',
  pt: 'Chat, comandos e alertas',
  fr: 'Chat, commandes et alertes en direct',
  zh: '直播聊天、指令和直播提醒',
  ja: 'ライブチャット、コマンド、配信通知',
};

export const socialImage = (locale: DocLocale) => 'social/remakelive-studio-' + locale + '.jpg';
export const siteIcon = 'social/signal.svg';

type SocialTag = { property: string; content: string } | { name: string; content: string };

// The landing build and VizePress both escape these attributes when rendering HTML.
export function socialMetadata(
  siteUrl: string, title: string, description: string, url: string, locale: DocLocale, type: 'website' | 'article' = 'website',
): SocialTag[] {
  const image = new URL(socialImage(locale), siteUrl).href;
  const alt = product + ' — ' + cardCaptions[locale];
  return [
    { name: 'robots', content: 'max-image-preview:large' },
    { property: 'og:site_name', content: product },
    { property: 'og:type', content: type },
    { property: 'og:locale', content: ogLocale[locale] },
    { property: 'og:url', content: url },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: image },
    { property: 'og:image:type', content: 'image/jpeg' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: alt },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    { name: 'twitter:image:alt', content: alt },
  ];
}
