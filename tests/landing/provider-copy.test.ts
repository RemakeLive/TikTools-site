import { expect, test } from 'bun:test';
import { docLocales } from '../../docs/locales.ts';
import { renderLandingHtml } from '../../landing/search.ts';
import { siteConfig } from '../../scripts/lib/site-config.ts';

for (const locale of docLocales) {
  test(`the ${locale} search preview lists shipped providers and keeps the Kick pilot in the page`, () => {
    const shell = `<html lang="${locale}"><head><title>RemakeLive Studio</title></head><body><div id="app"></div></body></html>`;
    const html = renderLandingHtml(shell, siteConfig({}));
    const head = html.slice(0, html.indexOf('</head>'));
    expect(head).toContain('TikTok LIVE');
    expect(head).toContain('Twitch');
    expect(head).not.toContain('Kick');
    expect(html).toContain('Kick');
    expect(html).not.toContain('{kick}');
  });
}
