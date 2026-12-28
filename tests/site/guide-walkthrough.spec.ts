import { expect, test } from '@playwright/test';
import { docLocales, trackPageErrors } from './support/index.ts';
import { docCopy } from '../../docs/locales.ts';

for (const locale of docLocales) {
  test(`practice a connection and a chat filter in ${locale} without opening the demo`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 });
    const errors = trackPageErrors(page);
    await page.goto(`${locale}/user/web-app.html`);
    const connection = page.locator('[data-guide="webConnection"]');
    const advance = connection.locator('.rm-guide-scene button');
    await expect(advance).toHaveAccessibleName(/luna_live/);
    await advance.focus();
    await advance.press('Enter');
    await expect(advance).toBeFocused();
    await expect(connection).toHaveAttribute('data-step', 'explore');
    await advance.click();
    await advance.click();
    await expect(connection).toHaveAttribute('data-step', 'connect');
    await advance.click();
    await expect(connection).toHaveAttribute('data-step', 'creator');

    const actions = page.locator('[data-guide="webBonus"]');
    await actions.locator('.doc-guide__steps button').last().click();
    await actions.getByRole('combobox').selectOption({ index: 1 });
    const event = page.locator('[data-guide="webEvents"]');
    await expect(event).toHaveAttribute('data-step', 'profile');
    await event.locator('.doc-guide__steps button').nth(3).click();
    await expect(event.locator('[data-active]')).toContainText('!hello');
    await expect(connection).toHaveAttribute('data-step', 'creator');
    expect(await page.locator('.doc-guide').evaluateAll(items =>
      items.every(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().right <= innerWidth))).toBe(true);
    await expect(page.locator('iframe')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test('the advanced demo opens only on request and closes without resetting the example', async ({ page }) => {
  await page.goto('es/user/cloud/changes.html');
  const guide = page.locator('[data-guide="changes"]');
  await expect(page.locator('iframe')).toHaveCount(0);
  await guide.locator('.rm-guide-scene button').click();
  const step = await guide.getAttribute('data-step');
  await guide.getByRole('button', { name: docCopy.es.loadDemo }).click();
  await expect(page.locator('iframe')).toHaveAttribute('sandbox', 'allow-scripts');
  await expect(page.locator('iframe')).toHaveAttribute('src', /tour=changes/);
  await guide.getByRole('button', { name: docCopy.es.closeDemo }).click();
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(await guide.getAttribute('data-step')).toBe(step);
});

test('the initial example stays readable and inactive until the article scripts are ready', async ({ page }) => {
  const scripts = Promise.withResolvers<void>();
  await page.route('**/*.js', async route => {
    await scripts.promise;
    await route.continue();
  });
  const guide = page.locator('[data-guide="webConnection"]');
  const next = guide.locator('.rm-guide-scene button');
  try {
    await page.goto('es/user/web-app.html', { waitUntil: 'commit' });
    await expect(guide).toContainText('@luna_live');
    await expect(guide.getByRole('combobox')).toBeDisabled();
    await expect(next).toBeDisabled();
  } finally {
    scripts.resolve();
  }
  await expect(next).toBeEnabled();
  await next.click();
  await expect(guide).toHaveAttribute('data-step', 'explore');
});
