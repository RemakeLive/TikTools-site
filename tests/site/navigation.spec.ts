import { expect, test } from '@playwright/test';
import { siteConfig } from '../../scripts/lib/site-config.ts';
import { viewport } from './support/constants.ts';

test('changing language keeps the selected landing section, including at the English root', async ({ page }) => {
  const { base } = siteConfig();
  await page.goto('landing/es/#features');
  for (const locale of ['en', 'pt']) {
    await page.locator('.landing-language').selectOption(locale);
    const path = locale === 'en' ? base : `${base}landing/${locale}/`;
    await expect(page).toHaveURL(url => url.pathname === path && url.hash === '#features');
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('#alert-title')).toBeInViewport();
  }
});

test('returning to the top keeps the localized page and alert draft', async ({ page }) => {
  await page.goto('landing/es/#features');
  const viewer = page.locator('#features').getByRole('textbox');
  await viewer.fill('Nora');
  await page.locator('.landing-footer .landing-header__brand').click();
  await expect(page).toHaveURL(/\/landing\/es\/#top$/);
  await expect(page.locator('.landing-header')).toBeInViewport();
  await expect(page.locator('.alert-replay')).toContainText('Nora');
});

test('mobile navigation keeps focus visible and closes when tabbing past its links', async ({ page }) => {
  await page.setViewportSize({ ...viewport.mobile, width: 320 });
  await page.goto('landing/es/');
  const toggle = page.locator('.menu-toggle');
  await expect(toggle).toBeInViewport({ ratio: 1 });
  await toggle.press('Enter');
  const links = page.locator('#navigation :is(a, button)');
  await expect(links.first()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(links.nth(1)).toBeFocused();
  await page.keyboard.press('Tab');
  const download = page.locator('#navigation a[href*="/releases"]');
  await expect(download).toBeFocused();
  await expect(download).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Tab');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#navigation')).toBeHidden();
  await expect(page.locator('.landing-sound-toggle')).toBeFocused();
});
