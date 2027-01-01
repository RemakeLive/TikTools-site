import { docCopy, docLocales, type DocLocale } from '../docs/locales.ts';
import { product, siteIcon, socialImage, socialMetadata } from '../docs/scripts/social.ts';
import { userGuidePath } from '../docs/experience/landing/guides.ts';
import type { siteConfig } from '../scripts/lib/site-config.ts';
import { landingContent } from './src/content.ts';
import { landingPath, releasesUrl } from './src/links.ts';
import { providerContent } from './src/providers-content.ts';
import { sectionsContent } from './src/sections-content.ts';

type Site = ReturnType<typeof siteConfig>;

const searchCopy: Record<DocLocale, { title: string; summary: string }> = {
  en: {
    title: 'Alerts and chat commands for TikTok LIVE',
    summary: 'Show gift alerts, run chat commands and reward viewers with points. Connect TikTok LIVE on the web or use TikTok LIVE and Twitch on desktop.',
  },
  es: {
    title: 'Alertas y comandos para TikTok LIVE',
    summary: 'Muestra regalos, crea comandos de chat y premia a tus espectadores con puntos. Usa TikTok LIVE en la web y también Twitch en escritorio.',
  },
  pt: {
    title: 'Alertas e comandos para TikTok LIVE',
    summary: 'Mostre presentes, crie comandos de chat e dê pontos ao público. Use o TikTok LIVE na web ou o TikTok LIVE e a Twitch no computador.',
  },
  fr: {
    title: 'Alertes et commandes pour TikTok LIVE',
    summary: 'Affichez les cadeaux, créez des commandes et offrez des points. Utilisez TikTok LIVE sur le web et retrouvez aussi Twitch sur ordinateur.',
  },
  zh: {
    title: 'TikTok LIVE 直播提醒和聊天指令',
    summary: '在直播中显示礼物提醒，设置聊天指令，用积分奖励观众。网页版可连接公开的 TikTok LIVE 直播间，桌面版还支持 Twitch。',
  },
  ja: {
    title: 'TikTok LIVE のアラートとチャットコマンド',
    summary: '配信にギフト通知を表示し、チャットコマンドを設定して視聴者にポイントを贈れます。ウェブ版は TikTok LIVE に、デスクトップ版は Twitch にも対応しています。',
  },
};

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

// Real page content before JS loads. Vue replaces this subtree in one mount.
function initialContent(locale: DocLocale, site: Site): string {
  const copy = landingContent[locale];
  const { recipes } = sectionsContent[locale];
  const docs = `${site.base}${locale}/`;
  const links = docLocales.map(lang => `<a href="${site.base + landingPath(lang)}" lang="${lang}" hreflang="${lang}">${escape(docCopy[lang].label)}</a>`);
  return `<div class="landing landing-static">
      <header class="landing-header">
        <a class="landing-header__brand" href="${site.base + landingPath(locale)}">${product}</a>
        <a href="${docs}">${escape(copy.readDocs)}</a>
        <a href="${releasesUrl}">${escape(copy.download)}</a>
      </header>
      <main>
        <section class="landing-hero">
          <div class="hero-copy">
            <h1>${escape(copy.title)} <span>${escape(copy.accent)}</span></h1>
            <p>${escape(copy.subtitle)}</p>
            <div class="action">
              <a class="ts-button" href="${site.base}app/login.html?locale=${locale}">${escape(copy.openApp)} ↗</a>
              <a class="demo-link" href="${site.base}demo/?locale=${locale}">${escape(copy.tryDemo)}</a>
            </div>
          </div>
        </section>
        <section class="landing-static__guides">
          <h2>${escape(recipes.title)}</h2>
          <p>${escape(providerContent[locale].note.replace('{kick}', 'Kick'))}</p>
          <ul>
            ${recipes.cards.map(card => `<li><a href="${docs}user/${card.guide}">${escape(card.title)}</a> ${escape(card.text)}</li>`).join('\n            ')}
            <li><a href="${docs}user/${userGuidePath.points}">${escape(copy.pointGuide)}</a></li>
            <li><a href="${docs}user/${userGuidePath.alerts}">Stage Alerts</a></li>
            <li><a href="${docs}user/installation.html">${escape(copy.install)}</a></li>
          </ul>
        </section>
      </main>
      <footer class="landing-footer">
        <a href="${docs}developer/">${escape(docCopy[locale].developer)}</a>
        <a href="${site.base}docs/">${escape(docCopy[locale].language)}</a>
        <nav aria-label="${escape(docCopy[locale].language)}">${links.join(' ')}</nav>
      </footer>
    </div>`;
}

export function renderLandingHtml(html: string, site: Site): string {
  const language = html.match(/<html lang="([^"]+)"/)?.[1];
  const locale = docLocales.find(lang => lang === language);
  if (!locale) throw new Error('Missing or unsupported landing language');
  return html
    .replace(`<title>${product}</title>`, () => head(locale, site))
    .replace('<div id="app"></div>', () => `<div id="app">${initialContent(locale, site)}</div>`);
}

function head(locale: DocLocale, site: Site): string {
  const copy = searchCopy[locale];
  const url = site.url + landingPath(locale);
  const title = `${product} | ${copy.title}`;
  const social = socialMetadata(site.url, title, copy.summary, url, locale);
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': site.url + '#website', name: product, url: site.url, inLanguage: docLocales },
      {
        '@type': 'SoftwareApplication', name: product, url, description: copy.summary,
        applicationCategory: 'MultimediaApplication', operatingSystem: ['Windows', 'Linux'],
        inLanguage: docLocales, downloadUrl: releasesUrl, image: site.url + socialImage(locale),
      },
    ],
  };
  return [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(copy.summary)}">`,
    `<link rel="icon" type="image/svg+xml" href="${escape(site.base + siteIcon)}">`,
    `<link rel="canonical" href="${escape(url)}">`,
    ...docLocales.map(lang => `<link rel="alternate" hreflang="${lang}" href="${escape(site.url + landingPath(lang))}">`),
    `<link rel="alternate" hreflang="x-default" href="${escape(site.url)}">`,
    ...social.map(tag => `<meta ${'name' in tag ? `name="${tag.name}"` : `property="${tag.property}"`} content="${escape(tag.content)}">`),
    `<script type="application/ld+json">${JSON.stringify(graph).replaceAll('<', '\\u003c')}</script>`,
  ].join('\n    ');
}
