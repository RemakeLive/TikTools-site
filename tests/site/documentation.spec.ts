import { expect, test, type Page } from '@playwright/test';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';
import {
  demoTestId,
  demoUrl,
  docLocales,
  expectFirstChatMessage,
  frameTestId,
  qaArtifacts,
  qaScreenshot,
  qaWrite,
  readyPanelFrame,
  selector,
  trackPageErrors,
  viewport,
} from './support/index.ts';
import { readArticles } from '../../docs/scripts/content.ts';
import { docCopy, localizedDocumentPath, type DocLocale } from '../../docs/locales.ts';
import { siteConfig } from '../../scripts/lib/site-config.ts';
import { STORAGE_KEY, defined } from '../shared/index.ts';
import { DEMO_STORAGE_PREFIX, frameMessageType } from '../../docs/.vizepress/theme/demo/contract.ts';

/** Longer than the mobile navigation's exit animation, so QA captures never catch a transition. */
const NAV_SETTLE_MS = 550;

const root = resolve(import.meta.dirname, '../..');
const site = siteConfig();
const articles = readArticles();
const htmlPath = (path: string) => path.replace(/\.md$/, '.html');
const canonicalPath = (path: string) => path.replace(/index\.md$/, '').replace(/\.md$/, '.html');
async function switchSiteLocale(page: Page, current: DocLocale, target: DocLocale): Promise<void> {
  const trigger = page.getByRole('combobox', { name: docCopy[current].language, exact: true });
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveValue(current);
  await trigger.selectOption(target);
}

async function localNetworkOnly(page: Page, baseURL: string) {
  const origin = new URL(baseURL).origin;
  const external: string[] = [];
  const sockets: string[] = [];
  page.on('websocket', (socket) => sockets.push(socket.url()));
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (/^(data:|blob:)/.test(url) || new URL(url).origin === origin) await route.continue();
    else {
      external.push(url);
      await route.abort();
    }
  });
  return { external, sockets };
}

// Article metadata contracts (translations, revisions, heading anchors,
// ordering) are pinned by `bun docs/scripts/check.ts` and
// `docs/scripts/content.test.ts`, not in the browser suite.

for (const locale of docLocales) {
  test(`the ${locale} landing footer exposes the documentation language selector before JavaScript`, async ({ request }) => {
    const response = await request.get(locale === 'en' ? './' : `landing/${locale}/`);
    expect(response.ok()).toBe(true);
    const footer = (await response.text()).match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
    expect(footer).toContain(`<a href="${site.base}docs/">${docCopy[locale].language}</a>`);
  });

  test(`the ${locale} web tutorial opens the localized workspace and keeps test data copyable`, async ({ page, baseURL }) => {
    await page.setViewportSize(viewport.mobile);
    await page.goto(`${locale}/`);
    await page.locator('.docs-home__path a[href$="/user/web-app.html"]').click();
    await expect(page.locator('h1#web-app')).toBeVisible();
    const launch = page.locator('.doc-steps a[target="_blank"]');
    expect(await launch.evaluate(link => link instanceof HTMLAnchorElement && link.href))
      .toBe(new URL(`app/?locale=${locale}`, baseURL).href);
    const template = page.locator('pre code').first();
    await expect(template).toHaveText('{{ globals.greeting }} {{ event.user.nickname }}');
    const sample = await page.locator('.language-json pre code').innerText();
    expect(JSON.parse(sample)).toMatchObject({
      type: 'live.chat',
      user: { nickname: 'Ana' },
      data: { comment: '!hello' },
    });
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test(`localized built pages (${locale}) expose matching lang, canonical, hreflang and sitemap entries`, async ({ request }) => {
    const sitemap = await request.get('sitemap.xml');
    expect(sitemap.ok()).toBe(true);
    const xml = await sitemap.text();
    const locations = new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => defined(match[1])));
    const localized = (await articles).filter((entry) =>
      String(entry.frontmatter.locale) === locale
      && localizedDocumentPath(entry.relativePath) !== undefined);
    for (const article of localized) {
      const response = await request.get(htmlPath(article.relativePath));
      expect(response.status(), article.relativePath).toBe(200);
      const html = await response.text();
      const articleLocale = String(article.frontmatter.locale);
      const tail = defined(localizedDocumentPath(canonicalPath(article.relativePath))).tail;
      expect(html, article.relativePath).toMatch(new RegExp(`<html[^>]+lang="${articleLocale}"`));
      expect(html).toContain(`<link rel="canonical" href="${new URL(canonicalPath(article.relativePath), site.url).href}">`);
      for (const language of docLocales) {
        expect(html).toContain(`<link rel="alternate" hreflang="${language}" href="${new URL(`${language}/${tail}`, site.url).href}">`);
      }
      expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${new URL(tail ? `en/${tail}` : 'docs/', site.url).href}">`);
      expect(locations.has(new URL(canonicalPath(article.relativePath), site.url).href), article.relativePath).toBe(true);
      expect(html).not.toContain('tests/e2e');
    }
  });
}

test('sitemap indexes the six landing pages once and keeps English aliases out', async ({ request }) => {
  const response = await request.get('sitemap.xml');
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  expect(xml).not.toContain('<lastmod>');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => defined(match[1]));
  expect(new Set(urls).size).toBe(urls.length);
  expect(urls).not.toContain(site.url + 'landing/');
  expect(urls).not.toContain(site.url + 'landing/en/');
  expect(urls).not.toContain(site.url + '404.html');
  expect(urls).toContain(site.url + 'docs/');
  for (const lang of docLocales) {
    const url = lang === 'en' ? site.url : site.url + `landing/${lang}/`;
    expect(urls).toContain(url);
    const entry = xml.split('<url>').find(item => item.includes(`<loc>${url}</loc>`));
    expect(entry).toContain(`<xhtml:link rel="alternate" hreflang="en" href="${site.url}"/>`);
    expect(entry).toContain(`<xhtml:link rel="alternate" hreflang="x-default" href="${site.url}"/>`);
  }
});

test('locale switching preserves the equivalent article and stable heading in all six languages', async ({ page }) => {
  await page.setViewportSize(viewport.desktop);
  await page.goto('en/user/preferences/backups.html#restore-and-verify');
  let current: typeof docLocales[number] = 'en';
  for (const locale of [...docLocales.filter((locale) => locale !== 'en'), 'en'] as const) {
    await switchSiteLocale(page, current, locale);
    await expect(page).toHaveURL(new RegExp(`/${locale}/user/preferences/backups\\.html#restore-and-verify$`));
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    const canonical = new URL(`${locale}/user/preferences/backups.html`, site.url).href;
    await expect(page.locator('head link[rel="canonical"]')).toHaveAttribute('href', canonical);
    await expect(page.locator('head meta[property="og:url"]')).toHaveAttribute('content', canonical);
    await expect(page.locator('#restore-and-verify')).toBeVisible();
    current = locale;
  }
});

test('one language selector is available on the docs directory and switches locale homes', async ({ page }) => {
  await page.goto('docs/');
  const rootSelector = page.getByRole('combobox', { name: docCopy.en.language, exact: true });
  await expect(rootSelector).toBeVisible();
  await expect(rootSelector).toHaveValue('en');
  await expect(page.getByRole('navigation', { name: docCopy.en.language })).toHaveCount(0);

  await page.goto('es/');
  await switchSiteLocale(page, 'es', 'fr');
  await expect(page).toHaveURL(/\/fr\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('.docs-home')).toBeVisible();
});

test('local search opens an included generated RPC section', async ({ page }) => {
  const families: string[] = [];
  page.on('request', request => {
    if (/\/chunks\/automation\.[^/]+\.js$/.test(request.url())) families.push(request.url());
  });
  const method = 'automation.adoption.resolve';
  const heading = 'rpc-automation-adoption-resolve';
  const href = `${site.base}en/developer/control-api.html#${heading}`;
  await page.goto('en/developer/');
  await page.locator('.VPNavBarSearch button').click();
  await page.locator('#localsearch-input').fill(method);
  const result = page.locator(`.VPLocalSearchBox a[href="${href}"]`);
  await expect(result).toBeVisible();
  await result.click();
  await expect(page).toHaveURL((url) => url.pathname + url.hash === href);
  const section = page.locator(`#${heading}`);
  await expect(section).toContainText(method);
  expect(families).toHaveLength(0);
  const details = section.locator('xpath=following-sibling::details');
  await details.nth(0).locator('summary').click();
  await expect(details.nth(0).locator('code')).toContainText('OwnerAdoptionEmpty');
  await details.nth(1).locator('summary').click();
  await expect(details.nth(1).locator('code')).toContainText('"type"');
  expect(families).toHaveLength(1);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`local search has one focus ring in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('en/');
    await page.locator('.directory-search').click();
    const input = page.locator('#localsearch-input');
    const bar = page.locator('.VPLocalSearchBox .search-bar');
    await expect(input).toBeFocused();
    // A text input matches :focus-visible even after pointer activation.
    await expect(input).toHaveJSProperty('type', 'search');
    expect(await input.evaluate((node) => node.matches(':focus-visible'))).toBe(true);
    await expect(input).toHaveCSS('outline-style', 'none');
    await expect(bar).toHaveCSS('outline-style', 'solid');
    await expect(bar).toHaveCSS('outline-width', '2px');
    await expect(bar).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
    await expect(bar).toHaveCSS('outline-offset', '-1px');
    await input.fill('backup');
    await expect(page.locator('.VPLocalSearchBox a.result').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(input).not.toBeVisible();
  });
}

for (const locale of docLocales) {
  test(`${locale}: local search has translated controls and locale-specific results`, async ({ page }) => {
    await page.goto(`${locale}/user/preferences/backups.html`);
    await page.locator('.VPNavBarSearch button').click();
    const input = page.locator('#localsearch-input');
    await expect(input).toHaveAttribute('placeholder', docCopy[locale].search);
    await input.fill(({ en: 'Back up', es: 'Respaldar', pt: 'backup', fr: 'sauvegarde', zh: '备份', ja: 'バックアップ' })[locale]);
    const results = page.locator('.VPLocalSearchBox a.result');
    await expect(results.first()).toBeVisible();
    const urls = await results.evaluateAll((links) => links.map((link) => (link instanceof HTMLAnchorElement ? link.href : '')));
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.every((url) => new URL(url).pathname.startsWith(`${site.base}${locale}/`))).toBe(true);
    const backups = (await articles).find((entry) => entry.relativePath === `${locale}/user/preferences/backups.md`);
    const backupsTitle = backups?.frontmatter.title;
    if (typeof backupsTitle !== 'string') throw new Error(`the ${locale} backups article has no title`);
    await expect(results.filter({ hasText: backupsTitle }).first()).toBeVisible();
    await input.fill('zzzznoresultstiktoolsreview');
    await expect(page.locator('.VPLocalSearchBox')).toContainText(docCopy[locale].noResults);
    await page.keyboard.press('Escape');
    await expect(input).not.toBeVisible();
  });

  test(`${locale}: mobile navigation reaches user and developer documentation`, async ({ page }) => {
    await page.setViewportSize(viewport.mobile);
    await page.goto(`${locale}/user/live/feed.html`);
    const menu = page.getByRole('button', { name: docCopy[locale].navigation, exact: true });
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    const sidebar = page.locator('.VPSidebar');
    await expect(sidebar).toBeVisible();
    const backupSelector = `a[href="${site.base}${locale}/user/preferences/backups.html"]`;
    const backupLink = sidebar.locator(backupSelector);
    if (!await backupLink.isVisible()) {
      const section = sidebar.locator('.VPSidebarItem.level-0').filter({ has: page.locator(backupSelector) });
      await section.locator(':scope > .item').click();
    }
    await backupLink.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/user/preferences/backups\\.html$`));
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await page.getByRole('button', { name: docCopy[locale].mobileMenu, exact: true }).click();
    await page.locator('.VPNavScreenMenuGroup').getByRole('button', { name: docCopy[locale].audience, exact: true }).click();
    await page.locator('.VPNavScreen').getByRole('link', { name: docCopy[locale].developer, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/developer/$`));
    await expect(page.locator('.VPNavScreen')).not.toBeVisible();
    await expect(page.locator('main h1')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (locale === 'es') {
      if (qaArtifacts) {
        // QA captures intentionally wait beyond the navigation exit animation.
        await page.waitForTimeout(NAV_SETTLE_MS);
        await qaScreenshot(page, 'tiktools-docs-review-docs-mobile.png');
      }
      await menu.click();
      await expect(menu).toHaveAttribute('aria-expanded', 'true');
      if (qaArtifacts) {
        await page.waitForTimeout(NAV_SETTLE_MS);
        await qaScreenshot(page, 'tiktools-docs-review-docs-mobile-navopen.png');
      }
    }
  });
}

test('docs load demo iframes automatically without native IPC or external requests', async ({ page, baseURL }) => {
  const network = await localNetworkOnly(page, defined(baseURL));
  const requests: string[] = [];
  const errors = trackPageErrors(page);
  page.on('request', (request) => requests.push(request.url()));
  await page.setViewportSize(viewport.desktop);
  await page.goto('es/user/live/feed.html');
  await expect(page.locator('iframe')).toHaveCount(1);
  const frame = await readyPanelFrame(page);
  await expect.poll(() => requests.some(url => new URL(url).pathname.startsWith(`${site.base}demo/`))).toBe(true);
  await expect(frame.locator('html')).toHaveAttribute('lang', 'es');
  expect(new URL(frame.url()).origin).toBe(new URL(defined(baseURL)).origin);
  expect(await frame.evaluate(() => Object.hasOwn(window, 'ipc'))).toBe(false);
  expect(await frame.evaluate(() => Object.hasOwn(window, '__TIKTOOLS_E2E_STATE__'))).toBe(false);
  const iframe = page.locator(selector.panelFrame);
  await expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
  expect(await iframe.evaluate((node: HTMLIFrameElement) => node.contentDocument === null)).toBe(true);
  // The document is served locally, but its security origin must be opaque.
  expect(await frame.evaluate(() => {
    function denied(read: () => unknown) {
      try { read(); return false; }
      catch (error) { return error instanceof DOMException && error.name === 'SecurityError'; }
    }
    return {
      origin: window.origin,
      parentDOM: denied(() => parent.document),
      local: denied(() => localStorage),
      session: denied(() => sessionStorage),
    };
  })).toEqual({ origin: 'null', parentDOM: true, local: true, session: true });
  await expect(page.getByRole('button', { name: 'Cargar demo interactiva', exact: true })).toHaveCount(0);
  await qaScreenshot(page, 'tiktools-docs-review-docs-desktop.png');
  expect(network.external).toEqual([]);
  expect(network.sockets).toEqual([]);
  expect(errors).toEqual([]);
});

test('reset and reload discard only the affected frame’s in-memory preferences', async ({ page, baseURL }) => {
  const network = await localNetworkOnly(page, defined(baseURL));
  await page.goto('en/user/live/feed.html');
  const first = await readyPanelFrame(page);
  const iframe = page.locator(selector.panelFrame);
  const src = defined(await iframe.getAttribute('src'));
  const instance = defined(new URL(src, page.url()).searchParams.get('instance'));
  expect(new URL(first.url()).searchParams.get('instance')).toBe(instance);
  const prefix = `${DEMO_STORAGE_PREFIX}${instance}.`;
  await page.evaluate(({ keys, prefix }) => {
    localStorage.setItem(keys.locale, 'fr');
    localStorage.setItem('tiktok-live-username', 'real-app-sentinel');
    localStorage.setItem(keys.viewState, JSON.stringify({ version: 1, feed: { searchQuery: 'real-app-query' } }));
    sessionStorage.setItem('real-app-session-sentinel', 'keep-session');
    localStorage.setItem(prefix + 'review-sentinel', 'keep-local');
    sessionStorage.setItem(prefix + 'review-sentinel', 'keep-session');
  }, { keys: STORAGE_KEY, prefix });
  // Even a second copy of the exact same URL must have independent state.
  await iframe.evaluate((node: HTMLIFrameElement) => {
    const copy = node.cloneNode(false) as HTMLIFrameElement;
    copy.id = 'isolated-second-demo';
    copy.loading = 'eager';
    copy.style.cssText = 'display:block;width:100%;height:650px';
    document.body.append(copy);
  });
  const secondElement = defined(await page.locator('#isolated-second-demo').elementHandle());
  const second = defined(await secondElement.contentFrame());
  const search = `${selector.liveFeed} input[type="search"]`;
  const firstSearch = first.locator(search);
  const secondSearch = second.locator(search);
  await expect(firstSearch).toHaveValue('');
  await expect(secondSearch).toHaveValue('');
  expect(new URL(second.url()).searchParams.get('instance')).toBe(instance);
  await firstSearch.fill('only-first-frame');
  await secondSearch.fill('only-second-frame');
  await expect(firstSearch).toHaveValue('only-first-frame');
  await page.getByTestId(frameTestId.reset).click();
  await expect(firstSearch).toHaveValue('');
  await expect(page.getByTestId(frameTestId.step)).toBeEnabled();
  await expect(secondSearch).toHaveValue('only-second-frame');
  await second.evaluate(() => location.reload());
  await expect(secondSearch).toHaveValue('');
  const stored = await page.evaluate(({ keys, prefix }) => ({
    appLocale: localStorage.getItem(keys.locale),
    appCreator: localStorage.getItem('tiktok-live-username'),
    appView: localStorage.getItem(keys.viewState),
    appSession: sessionStorage.getItem('real-app-session-sentinel'),
    local: Object.entries(localStorage).filter(([key]) => key.startsWith(prefix)),
    session: Object.entries(sessionStorage).filter(([key]) => key.startsWith(prefix)),
  }), { keys: STORAGE_KEY, prefix });
  expect(stored).toEqual({
    appLocale: 'fr',
    appCreator: 'real-app-sentinel',
    appView: JSON.stringify({ version: 1, feed: { searchQuery: 'real-app-query' } }),
    appSession: 'keep-session',
    local: [[prefix + 'review-sentinel', 'keep-local']],
    session: [[prefix + 'review-sentinel', 'keep-session']],
  });
  expect(network.external).toEqual([]);
  expect(network.sockets).toEqual([]);
});

test('the docs toolbar rejects forged, misdirected and out-of-bounds frame state', async ({ page }) => {
  await page.goto('en/user/first-live.html');
  const panel = page.locator('.demo-frame[data-panel="connection"]');
  await panel.scrollIntoViewIfNeeded();
  await expect(panel.getByTestId(frameTestId.step)).toBeEnabled();
  const feed = page.locator('.demo-frame[data-panel="feed"]');
  await feed.scrollIntoViewIfNeeded();
  await expect(feed.getByTestId(frameTestId.step)).toBeEnabled();
  const counts = await panel.evaluate(async (node, type) => {
    const frame = node.querySelector('iframe');
    const sibling = document.querySelector<HTMLIFrameElement>('.demo-frame[data-panel="feed"] iframe');
    if (!frame?.contentWindow || !sibling?.contentWindow) throw new Error('Expected both demo windows');
    const instance = new URL(frame.src).searchParams.get('instance');
    const data = { type, instance, ready: true, paused: true, busy: false, events: 42, status: 'paused', connectionCase: 'normal' };
    const valid = { source: frame.contentWindow, origin: 'null', data };
    const cases = {
      wrongOrigin: { ...valid, origin: location.origin },
      wrongWindow: { ...valid, source: sibling.contentWindow },
      wrongInstance: { ...valid, data: { ...data, instance: 'another-valid-instance' } },
      oversizeHeight: { ...valid, data: { ...data, height: 1e9 } },
      negativeEvents: { ...valid, data: { ...data, events: -1 } },
      extraField: { ...valid, data: { ...data, command: 'reset' } },
      valid: { ...valid, data: { ...data, height: 640 } },
    };
    const results: Record<string, string | null | undefined> = {};
    for (const [name, { source, ...init }] of Object.entries(cases)) {
      // Firefox rejects a cross-origin WindowProxy in the event constructor.
      const event = new MessageEvent('message', init);
      Object.defineProperty(event, 'source', { value: source });
      window.dispatchEvent(event);
      // Read each render before the real app's periodic status can overwrite it.
      await Promise.resolve();
      results[name] = node.querySelector('.demo-frame__count')?.textContent;
    }
    return results;
  }, frameMessageType.state);
  expect(counts).toEqual({
    wrongOrigin: '0', wrongWindow: '0', wrongInstance: '0',
    oversizeHeight: '0', negativeEvents: '0', extraField: '0', valid: '42',
  });
});

test('standalone demo remains usable at desktop and mobile sizes', async ({ page, baseURL }, testInfo) => {
  const network = await localNetworkOnly(page, defined(baseURL));
  await page.goto(demoUrl({ scenario: 'feed', locale: 'es', instance: 'documentation-screenshots' }));
  await expect(page.locator(selector.liveFeed)).toBeVisible();
  await expect.poll(async () => JSON.parse((await page.getByTestId(demoTestId.metrics).textContent()) || '{}').client?.pending).toBe(0);
  // The before snapshot only feeds the review evidence.
  const before = qaArtifacts ? JSON.parse(defined((await page.getByTestId(demoTestId.metrics).textContent()))) : undefined;
  await page.getByTestId(demoTestId.step).click();
  await expect.poll(async () => JSON.parse((await page.getByTestId(demoTestId.metrics).textContent()) || '{}').host?.ticks).toBe(1);
  if (qaArtifacts) {
    const evidence = {
      url: page.url(),
      selector: selector.liveFeed,
      matchingPanels: await page.locator(selector.liveFeed).count(),
      visible: await page.locator(selector.liveFeed).isVisible(),
      before,
      after: JSON.parse(defined((await page.getByTestId(demoTestId.metrics).textContent()))),
      feedText: await page.locator(selector.liveFeed).innerText(),
    };
    const report = JSON.stringify(evidence, null, 2);
    await qaWrite('tiktools-docs-review-feed-evidence.json', `${report}\n`);
    await testInfo.attach('demo-feed-step', { body: report, contentType: 'application/json' });
  }
  await expectFirstChatMessage(page);
  await qaScreenshot(page, 'tiktools-docs-review-demo-desktop.png');
  await page.setViewportSize(viewport.mobile);
  await page.getByTestId(demoTestId.openControls).click();
  await page.getByTestId(demoTestId.step).click();
  await expect(page.getByTestId(demoTestId.reset)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await qaScreenshot(page, 'tiktools-docs-review-demo-mobile.png');
  expect(network.external).toEqual([]);
  expect(network.sockets).toEqual([]);
});

// The native-entry fallback test lives in remakelive-studio tests/e2e (it serves the real frontend bundle).

test('public JavaScript bundles contain no E2E fixture host or mutable test-state global', async () => {
  async function scripts(directory: string): Promise<string[]> {
    return (await Promise.all((await readdir(directory, { withFileTypes: true })).map((entry) => entry.isDirectory()
      ? scripts(join(directory, entry.name))
      : entry.name.endsWith('.js') ? [join(directory, entry.name)] : []))).flat();
  }
  const files = await scripts(join(root, 'dist/site'));
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    expect(source, file).not.toContain('__TIKTOOLS_E2E_STATE__');
    expect(source, file).not.toMatch(/tests[/\\]e2e[/\\]fixtures/);
  }
});

for (const javaScriptEnabled of [false, true]) {
  test.describe(`missing documents with JavaScript ${javaScriptEnabled ? 'enabled' : 'disabled'}`, () => {
    test.use({ javaScriptEnabled });

    test('a nested 404 offers a route back into the published site', async ({ page }) => {
      // Static hosting serves the root fallback while retaining the missing document URL.
      await page.route('**/en/user/missing-article.html', (route) => route.fulfill({
        status: 404,
        contentType: 'text/html',
        path: resolve(root, 'dist/site/404.html'),
      }));
      const response = await page.goto('en/user/missing-article.html');
      expect(response?.status()).toBe(404);
      const home = page.locator(javaScriptEnabled ? '.NotFound a' : 'noscript a');
      await expect(home).toBeVisible();
      expect([site.base, `${site.base}en/`]).toContain(await home.getAttribute('href'));
    });
  });
}

test('docs directories stay readable at 360px and link back to the localized product', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const locale of docLocales) {
    await page.goto(`${locale}/`);
    await expect(page.locator('.docs-home h1')).toHaveCount(1);
    await expect(page.locator('iframe')).toHaveCount(0);
    const landing = locale === 'en' ? site.base : `${site.base}landing/${locale}/`;
    await expect(page.locator('.docs-home__actions a')).toHaveAttribute('href', `${landing}#demo`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('the default landing and documentation share theme and navigation', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: docCopy.en.darkTitle }).click();
  await page.locator('.landing-links a').first().click();
  await expect(page.locator('.docs-home')).toBeVisible();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(page.locator('.VPNavBarTitle a')).toHaveAttribute('href', `${site.base}en/`);
  await page.locator('.site-landing-link').click();
  await expect(page.locator('.landing-hero')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(1);
});

test('directory search opens localized results and returns focus on Escape', async ({ page }) => {
  await page.goto('es/');
  const trigger = page.locator('.directory-search');
  await trigger.press('Enter');
  const input = page.locator('#localsearch-input');
  await expect(input).toBeFocused();
  await input.fill('Respaldar');
  await expect(page.locator('.VPLocalSearchBox a.result').first()).toHaveAttribute('href', /\/es\//);
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('the full-width directory wave animates in view and respects pause and motion preferences', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('es/');
  const wave = page.locator('.directory-waves');
  await expect(wave).toHaveAttribute('data-playing', 'true');
  expect(await wave.evaluate(node => node.clientWidth === node.parentElement?.clientWidth)).toBe(true);
  await page.getByRole('button', { name: docCopy.es.pauseMotion }).press('Enter');
  await expect(wave).toHaveAttribute('data-playing', 'false');
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole('button', { name: docCopy.es.resumeMotion }).click();
  await expect(wave).toHaveAttribute('data-playing', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(wave).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('.directory-motion')).toBeHidden();
});
