import { expect, test, type Page } from '@playwright/test';
import { selector, stageFrame, trackPageErrors } from './support/index.ts';

// Test the frame contract without credentials or a backend. The app repository
// exercises the actual sign-in form, session expiry and authenticated workspace.
function stubClient(page: Page) {
  return page.route('**/app/?**', route => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><html lang="es"><body>Web client</body></html>',
  }));
}

for (const width of [390, 1280]) {
  test(`the original sign-in frame takes over and restores the demo at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 780 });
    const errors = trackPageErrors(page);
    await stubClient(page);
    await page.goto('landing/es/#demo');
    const original = page.url();
    const entry = page.getByRole('button', { name: 'Iniciar sesión', exact: true });
    const fake = page.locator(selector.stageFrame);
    await expect(fake).toHaveAttribute('sandbox', 'allow-scripts allow-downloads');
    await expect(stageFrame(page).locator('#live-handle')).toBeVisible();
    const frame = page.locator('.web-access iframe');
    const app = page.frameLocator('.web-access iframe').locator('body');
    await entry.click();
    await expect(frame).toHaveAttribute('src', /\/app\/\?locale=es&entry=login&theme=(dark|light)$/);
    await expect(app).toContainText('Web client');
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
    await app.evaluate(() => parent.postMessage('tiktools:workspace-ready', location.origin));
    await expect(fake).toHaveCount(0);
    await expect(page.locator(selector.stageBar)).toHaveCount(0);
    await expect(app).toHaveAttribute('data-before-login', 'true');
    expect(await frame.evaluate(el => el.clientWidth === innerWidth && el.clientHeight === innerHeight)).toBe(true);
    await expect(page).toHaveURL(original);
    expect(context.pages()).toHaveLength(1);

    await page.reload();
    await expect(frame).toHaveAttribute('src', /&resume=1$/);
    await expect(fake).toHaveCount(0);
    await app.evaluate(() => parent.postMessage('tiktools:workspace-ready', location.origin));
    await expect(page.locator('.web-access--workspace')).toBeVisible();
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
    if (window === window.top) sessionStorage.setItem('tiktools.landing.workspace', '1');
  });
  await page.goto('landing/#demo');
  const frame = page.locator('.web-access iframe');
  await expect(frame).toHaveAttribute('src', /&resume=1$/);
  await expect(page.locator(selector.stageFrame)).toHaveCount(0);
  const app = page.frameLocator('.web-access iframe').locator('body');
  await app.evaluate(() => parent.postMessage('tiktools:workspace-logout', location.origin));
  await expect(frame).toHaveCount(0);
  await expect(stageFrame(page).locator('#live-handle')).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('tiktools.landing.workspace'))).toBeNull();
});
