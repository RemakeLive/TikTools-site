import { expect, test, type Page } from '@playwright/test';
import { selector, stageTestId, openStage, stageFrame, trackPageErrors } from './support/index.ts';

// Test the frame contract without credentials or a backend. The app repository
// exercises the actual sign-in form, session expiry and authenticated workspace.
function stubClient(page: Page, pending = false) {
  return page.route('**/app/?**', route => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><html lang="es"><body>Web client</body></html>',
  })).then(() => page.addInitScript((wait) => {
    if (wait || window === window.top || !location.pathname.endsWith('/app/')) return;
    window.addEventListener('DOMContentLoaded', () => {
      if (!location.search.includes('resume=1')) parent.postMessage('tiktools:login-ready', location.origin);
    });
  }, pending));
}

for (const width of [390, 1280]) {
  test(`the original sign-in frame takes over and restores the demo at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 780 });
    const errors = trackPageErrors(page);
    await stubClient(page);
    await page.goto('landing/es/#demo');
    const original = page.url();
    const entry = page.locator('.demo-heading').getByRole('button', { name: /Abrir app web/ });
    const fake = page.locator(selector.stageFrame);
    await expect(fake).toHaveAttribute('sandbox', 'allow-scripts allow-downloads');
    await expect(stageFrame(page).locator('#live-handle')).toBeVisible();
    const frame = page.locator('.web-access iframe');
    const app = page.frameLocator('.web-access iframe').locator('body');
    await entry.click();
    await expect(frame).toHaveAttribute('src', /\/app\/\?locale=es&entry=login&theme=(dark|light)$/);
    await expect(app).toContainText('Web client');
    await expect(page.locator('.web-access')).toHaveCSS('width', Math.min(440, width - 24) + 'px');
    await app.evaluate(() => parent.postMessage('tiktools:login-close', location.origin));
    await expect(frame).toHaveCount(0);
    await expect(entry).toBeFocused();

    await entry.click();
    await expect(app).toContainText('Web client');
    await stageFrame(page).locator('body').evaluate(() => parent.postMessage('tiktools:workspace-ready', '*'));
    await page.evaluate(() => window.postMessage('tiktools:workspace-ready', location.origin));
    await expect(entry).toBeVisible();
    await app.evaluate(el => {
      el.dataset.beforeLogin = 'true';
      parent.postMessage({ type: 'tiktools:login-size', height: 495 }, location.origin);
    });
    await expect(frame).toHaveAttribute('height', '495');
    await expect(frame).toHaveCSS('height', '495px');
    await app.evaluate(() => parent.postMessage('tiktools:workspace-ready', location.origin));
    await expect(fake).toHaveCount(0);
    await expect(page.locator(selector.stageBar)).toHaveCount(0);
    await expect(app).toHaveAttribute('data-before-login', 'true');
    expect(await frame.evaluate(el => el.clientWidth === innerWidth && el.clientHeight === innerHeight)).toBe(true);
    await expect(page).toHaveURL(original);
    expect(context.pages()).toHaveLength(1);

    await page.reload();
    await expect(frame).toHaveAttribute('src', /&resume=1$/);
    await expect(page.locator('.web-access')).toBeHidden();
    await expect(page.locator('.web-resume progress')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Cargar demo interactiva' })).toBeVisible();
    await expect(fake).toHaveCount(0);
    await app.evaluate(() => parent.postMessage('tiktools:workspace-ready', location.origin));
    await expect(page.locator('.web-access--workspace')).toBeVisible();
    expect(await frame.evaluate(el => el.closest('dialog')?.matches(':modal'))).toBe(true);
    await app.evaluate(() => parent.postMessage('tiktools:workspace-logout', location.origin));
    await expect(frame).toHaveCount(0);
    await expect(entry).toBeFocused();
    await expect(stageFrame(page).locator('#live-handle')).toBeVisible();
    await expect(page).toHaveURL(original);
    expect(errors).toEqual([]);
  });
}

test('an expired session on reload returns directly to the demo', async ({ page }) => {
  await stubClient(page);
  await page.addInitScript(() => {
    if (window === window.top) history.replaceState({ 'tiktools.landing.workspace': true }, '');
  });
  await page.goto('landing/#demo');
  const frame = page.locator('.web-access iframe');
  await expect(frame).toHaveAttribute('src', /&resume=1$/);
  await expect(page.locator(selector.stageFrame)).toHaveCount(0);
  const app = page.frameLocator('.web-access iframe').locator('body');
  await app.evaluate(() => parent.postMessage('tiktools:workspace-logout', location.origin));
  await expect(frame).toHaveCount(0);
  await expect(stageFrame(page).locator('#live-handle')).toBeVisible();
  expect(await page.evaluate(() => history.state?.['tiktools.landing.workspace'])).toBe(false);
});

for (const failure of ['unavailable', 'denied'] as const) {
  test(`the localized standalone demo remains accessible when fullscreen is ${failure}`, async ({ page }) => {
    const errors = trackPageErrors(page);
    await page.addInitScript(mode => {
      if (window !== window.top) return;
      Object.defineProperty(Element.prototype, 'requestFullscreen', {
        value: mode === 'unavailable' ? undefined : () => Promise.reject(new TypeError('Fullscreen denied')),
      });
    }, failure);
    await page.goto('landing/es/#demo');
    await expect(stageFrame(page).locator('#live-handle')).toBeVisible();
    const link = page.getByRole('link', { name: 'Abrir demo completa' });
    if (failure === 'denied') {
      await page.getByRole('button', { name: 'Pantalla completa', exact: true }).press('Enter');
      await expect(link).toBeFocused();
    }
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('target', '_blank');
    const url = new URL(await link.evaluate(node => (node as HTMLAnchorElement).href));
    expect(url.pathname).toMatch(/\/demo\/$/);
    expect(url.searchParams.get('locale')).toBe('es');
    for (const key of ['framed', 'showcase', 'instance']) expect(url.searchParams.has(key)).toBe(false);
    expect(errors).toEqual([]);
  });
}

test('manual navigation keeps the highlighted tool and guide through fullscreen', async ({ page }) => {
  await stubClient(page);
  await page.goto('landing/#demo');
  const demo = await openStage(page);
  const points = page.getByTestId(stageTestId.step('points'));
  await points.click();
  await expect(demo.locator('.points-leaderboard')).toBeVisible();
  await expect(points).toHaveAttribute('aria-current', 'step');

  await demo.getByRole('link', { name: 'Automations', exact: true }).click();
  await expect(page.getByTestId(stageTestId.step('automation'))).toHaveAttribute('aria-current', 'step');
  await expect(page.locator(selector.stageGuideLink)).toHaveAttribute('href', /\/automations\/first-rule.html$/);
  const expand = page.getByRole('button', { name: 'Full screen', exact: true });
  await expand.press('Enter');
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.id)).toBe('demo');
  await expect(page.locator(':fullscreen').getByText('Fictional data', { exact: true })).toBeInViewport();
  await page.getByRole('button', { name: 'Exit full screen', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => document.fullscreenElement === null)).toBe(true);
  await expect(expand).toBeFocused();
  await expect(page.getByTestId(stageTestId.step('automation'))).toHaveAttribute('aria-current', 'step');

  await demo.getByRole('link', { name: 'Settings', exact: true }).click();
  await expect(page.locator(selector.stageStep + '[aria-current]')).toHaveCount(0);
  await expect(page.locator('.landing-showcase__lesson h3')).toHaveText('Settings');
  await expect(page.locator(selector.stageGuideLink)).toHaveAttribute('href', /\/user\/preferences\/$/);
  await demo.getByRole('tab', { name: 'Account & Cloud' }).click();
  await expect(demo.getByText('Practice workspace')).toBeVisible();
  await demo.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.frameLocator('.web-access iframe').locator('body')).toContainText('Web client');
  await expect(demo.locator('input[type=email]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.web-access')).toHaveCount(0);
  await expect(demo.getByText('Practice workspace')).toBeVisible();
});

test('the top web entry opens access in place and restores focus on dismissal', async ({ page }) => {
  await stubClient(page);
  await page.goto('landing/es/');
  const entry = page.locator('.landing-hero').getByRole('button', { name: /Abrir app web/ });
  await entry.click();
  await expect(page.locator('.web-access iframe')).toHaveAttribute('src', /\/app\/\?locale=es&entry=login/);
  await page.getByRole('button', { name: 'cerrar', exact: true }).click();
  await expect(entry).toBeFocused();
});

test('a signed-in tab can revisit the landing page and use Back without signing out', async ({ page }) => {
  await stubClient(page, true);
  await page.addInitScript(() => {
    if (window !== window.top) return;
    sessionStorage.setItem('tiktools.landing.workspace', '1');
    sessionStorage.setItem('tiktools-web-session-expiry', String(Math.floor(Date.now() / 1000) + 3600));
  });
  await page.goto('landing/es/#demo');
  const frame = page.locator('.web-access iframe');
  const entry = page.locator('.demo-heading').getByRole('button', { name: /Abrir app web/ });
  await expect(entry).toBeVisible();
  await expect(frame).toHaveCount(0);
  await expect(page.locator('footer a[href*="app/login.html"]')).toHaveAttribute('href', /app\/login\.html\?locale=es$/);
  await entry.click();
  const app = page.frameLocator('.web-access iframe').locator('body');
  await expect(app).toContainText('Web client');
  await expect(page.locator('.web-access')).toBeHidden();
  await expect(page.locator('.web-access-progress')).toBeVisible();
  await app.evaluate(() => parent.postMessage('tiktools:workspace-ready', location.origin));
  await expect(page.locator('.web-access--workspace')).toBeVisible();
  await page.goBack();
  await expect(entry).toBeVisible();
  await expect(frame).toHaveCount(0);
  await page.goForward();
  await expect(frame).toHaveAttribute('src', /&resume=1$/);
  // Back during a pending session restore must also dismiss the access frame.
  await page.goBack();
  await expect(entry).toBeVisible();
  await expect(frame).toHaveCount(0);
  await page.goto('landing/es/');
  await expect(page.locator('.landing-header')).toBeVisible();
  await expect(frame).toHaveCount(0);
});

test('an invalid session opens sign-in and restores focus to the launcher', async ({ page }) => {
  await stubClient(page, true);
  await page.addInitScript(() => {
    if (window === window.top) sessionStorage.setItem('tiktools-web-session-expiry', String(Date.now() / 1000 + 3600));
  });
  await page.goto('landing/es/#demo');
  const entry = page.locator('.landing-stage__account');
  await expect(entry).toContainText('Abrir app web');
  await entry.click();
  const app = page.frameLocator('.web-access iframe').locator('body');
  await app.evaluate(() => {
    sessionStorage.removeItem('tiktools-web-session-expiry');
    parent.postMessage('tiktools:login-ready', location.origin);
  });
  await expect(page.locator('.web-access')).toBeVisible();
  await app.evaluate(() => parent.postMessage('tiktools:login-close', location.origin));
  await expect(entry).toContainText('Abrir app web');
  await expect(entry).toBeFocused();
});
