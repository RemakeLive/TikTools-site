import { expect, test } from '@playwright/test';
import {
  demoTestId, demoUrl, docLocales, expectFirstChatMessage, frameTestId, guideLink, openStage, qaArtifacts, qaScreenshot,
  retiredLandingSelectors, selector, stageFrame, stageTestId, trackPageErrors, viewport,
} from './support/index.ts';
import { defined } from '../shared/index.ts';
import { docCopy } from '../../docs/locales.ts';
import { landingContent } from '../../landing/src/content.ts';
import { experienceCopy } from '../../docs/experience/copy.ts';
import { showcaseSteps } from '../../docs/.vizepress/theme/demo/catalog.ts';

/** Width between the desktop and phone checks of the demo toolbar. */
const INTERMEDIATE_WIDTH = 1058;
/** Pixel tolerance for toolbar and shell edges. */
const LAYOUT_TOLERANCE_PX = 2;
/** Hero heading size: at least this on desktop, at most the second value on a phone. */
const MIN_HERO_FONT_PX = 40;
const MAX_MOBILE_HERO_FONT_PX = 36;

test('demo toolbar shares real controls, contains menus and fits desktop and mobile', async ({ page }) => {
  const errors = trackPageErrors(page);
  const more = page.getByTestId(demoTestId.more);
  const play = page.getByTestId(demoTestId.play);
  await test.step('open the demo and toggle play', async () => {
    await page.goto(demoUrl({ scenario: 'connection' }));
    await expect(more).toBeEnabled();
    await expect(play).toHaveClass(/base-button/);
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'true');
    await play.click();
    await expect(play).toHaveAttribute('aria-pressed', 'false');
  });
  await test.step('keep developer examples out of the menu and toggle the failure simulation', async () => {
    await more.click();
    await expect(page.getByRole('menuitem', { name: 'Component reference', exact: true })).toHaveCount(0);
    await page.getByRole('menuitemcheckbox', { name: 'Simulate an action failure' }).click();
    await more.click();
    await expect(page.getByRole('menuitemcheckbox', { name: 'Simulate an action failure' })).toHaveAttribute('aria-checked', 'true');
    await page.getByRole('menuitemcheckbox', { name: 'Simulate an action failure' }).click();
  });
  await test.step('check the toolbar fits each viewport width without overflow', async () => {
    for (const width of [viewport.desktop.width, INTERMEDIATE_WIDTH, viewport.mobile.width]) {
      await page.setViewportSize({ width, height: viewport.desktop.height });
      if (width === viewport.mobile.width) await page.getByTestId(demoTestId.openControls).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await expect.poll(async () => {
        const bar = defined(await page.locator(selector.demoControls).boundingBox());
        const menu = defined(await page.locator('.app-menu-bar').boundingBox());
        // The pinned demo may have a separate toolbar until the next API snapshot.
        const integrated = await page.locator('.app-menu-bar').locator(selector.demoControls).count();
        return integrated
          ? Math.abs(bar.y + bar.height / 2 - menu.y - menu.height / 2)
          : Math.abs(bar.y + bar.height - menu.y);
      }).toBeLessThan(LAYOUT_TOLERANCE_PX);
      const shell = await page.locator(selector.appLayout).boundingBox();
      expect(shell && shell.y + shell.height <= viewport.desktop.height + LAYOUT_TOLERANCE_PX).toBe(true);
      await expect(page.getByRole('button', { name: /^Diagnostics/ })).toBeInViewport();
      await expect(page.getByTestId(demoTestId.reset)).toBeInViewport();
    }
  });
  await test.step('check the scenario picker is gone, then open Points without errors', async () => {
    // The section comes from workspace navigation now; the toolbar has no scenario picker.
    await expect(page.getByRole('combobox', { name: 'Scenario', exact: true })).toHaveCount(0);
    await page.setViewportSize(viewport.desktop);
    await page.getByRole('link', { name: 'Points', exact: true }).click();
    await expect(page).toHaveURL(/#\/points$/);
    await expect(play).toBeVisible();
    expect(errors).toEqual([]);
  });
  await test.step('capture review screenshots when QA artifacts are enabled', async () => {
    // Review-only captures at the end of the test; skipped outside QA runs.
    if (qaArtifacts) {
      await page.setViewportSize(viewport.laptop);
      await qaScreenshot(page, 'tiktools-docs-design-demo-desktop.png');
      await page.setViewportSize(viewport.mobile);
      await qaScreenshot(page, 'tiktools-docs-design-demo-mobile.png');
    }
  });
});

test('the landing tour jumps between real views and docks the demo controls in the bar', async ({ page }) => {
  // The tour waits for an explicit start even when motion is enabled.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('landing/');
  const frame = page.locator(selector.stageFrame);
  await expect(frame).toHaveAttribute('src', /showcase=1/);
  // One landing step per showcase step.
  await expect(page.locator(selector.stageStep)).toHaveCount(showcaseSteps.length);
  const tourToggle = page.getByTestId(stageTestId.tourToggle);
  const pointsStep = page.getByTestId(stageTestId.step('points'));
  await expect(tourToggle).toHaveAttribute('aria-pressed', 'false');
  await expect(pointsStep).toBeDisabled();
  await expectFirstChatMessage(await openStage(page));
  const source = await frame.getAttribute('src');
  await pointsStep.click();
  await expect(page.locator(selector.stageLesson)).toHaveText(experienceCopy.en.topics.points.title);
  await expect(pointsStep).toHaveAttribute('aria-current', 'step');
  await expect(stageFrame(page).locator('.points-leaderboard')).toBeVisible();
  await expect(page.locator(selector.stageGuideLink)).toHaveAttribute('href', guideLink('points'));
  // Jumping between steps must never reload the demo.
  expect(await frame.getAttribute('src')).toBe(source);
  await tourToggle.click();
  await expect(tourToggle).toHaveAttribute('aria-pressed', 'true');
  await tourToggle.click();
  await expect(tourToggle).toHaveAttribute('aria-pressed', 'false');
  const stageBar = page.locator(selector.stageBar);
  const account = stageBar.getByRole('link', { name: 'Sign in', exact: true });
  await expect(account).toHaveAttribute('href', /\/app\/\?locale=en$/);
  await expect(account).not.toHaveAttribute('target', '_blank');
  await expect(stageBar.locator('.demo-frame__overlay a')).toBeVisible();
  await expect(stageBar.getByTestId(frameTestId.zoom)).toBeVisible();
  await expect(stageBar.getByTestId(frameTestId.zoom).locator('option:checked')).toContainText('%');
});

test('the Spanish guide stays put when the tour changes the length of its lesson', async ({ page }) => {
  await page.setViewportSize({ width: 752, height: 800 });
  await page.goto('landing/es/#demo');
  await expect(stageFrame(page).locator(selector.appLayout)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const geometry = () => page.locator('.demo-notes').evaluate(notes => {
    const link = notes.querySelector('a')!.getBoundingClientRect();
    return [notes.getBoundingClientRect().height, link.x, link.y - notes.getBoundingClientRect().y];
  });
  const initial = await geometry();
  await expectFirstChatMessage(await openStage(page));
  for (const { id } of showcaseSteps) {
    const step = page.getByTestId(stageTestId.step(id));
    await step.click();
    await expect(step).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('.demo-notes').getByRole('heading')).toHaveCount(1);
    expect(await geometry()).toEqual(initial);
  }
});

test('mobile shows one full-name language selector in the landing header', async ({ page }) => {
  await page.setViewportSize(viewport.mobile);
  await page.goto('landing/es/');
  const languageSelector = page.getByRole('combobox', { name: docCopy.es.language, exact: true });
  await expect(languageSelector).toHaveCount(1);
  await expect(languageSelector).toBeVisible();
  await expect(languageSelector).toHaveValue('es');
  await expect(languageSelector.locator('option:checked')).toHaveText('Español');
});

test('the visible demo starts on its own and a manual pause cancels Connect', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('landing/es/#demo');
  const frame = stageFrame(page);
  const toggle = page.getByTestId(stageTestId.tourToggle);
  const creator = frame.locator('#live-handle');
  await expect(creator).toHaveValue('');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true', { timeout: 12000 });
  const bounds = await page.locator(selector.stageFrame).evaluate(node => node.getBoundingClientRect());
  expect(bounds.top).toBeGreaterThanOrEqual(0);
  expect(bounds.bottom).toBeLessThanOrEqual(844);
  await expect(frame.locator('.showcase__cursor')).toHaveAttribute('data-visible', 'true');
  await expect(creator).toHaveValue('demo_creator');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(frame.locator('.showcase__cursor')).not.toHaveAttribute('data-visible', 'true');
  await expect(creator).toBeEditable();
});

test('the guided example requires Connect and lets visitors change the name before submitting', async ({ page }) => {
  const loading = Promise.withResolvers<void>();
  await page.route('**/demo/?**', async route => {
    await loading.promise;
    await route.continue();
  });
  await page.goto('landing/es/#demo', { waitUntil: 'domcontentloaded' });
  const frame = stageFrame(page);
  const creator = frame.locator('#live-handle');
  const toggle = page.getByTestId(stageTestId.tourToggle);
  try {
    await expect(toggle).toBeDisabled();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  } finally {
    loading.resolve();
  }
  await expect(toggle).toBeEnabled();
  await expect(creator).toHaveValue('');
  await toggle.click();
  await expect(creator).toHaveValue('demo_creator');
  await expect(page.getByTestId(stageTestId.step('alerts'))).toBeDisabled();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await creator.fill('mi_ejemplo');
  await frame.getByRole('button', { name: 'Conectar', exact: true }).click();
  await expectFirstChatMessage(frame);
  await expect(frame.getByText('@mi_ejemplo', { exact: true }).first()).toBeVisible();
  await expect(page.getByTestId(stageTestId.step('alerts'))).toBeEnabled();
});

test('the Spanish landing finds the plugin and tests a project in the dark demo', async ({ page }) => {
  const errors = trackPageErrors(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('landing/es/#demo');
  const frame = await openStage(page);
  await expectFirstChatMessage(frame);
  await expect(frame.locator('html')).toHaveAttribute('data-appearance', 'tiktoolsDark');
  await expect(frame.locator('.feed-event-icon').first()).toBeHidden();
  const badge = frame.locator('.event-role-badge--subscriber').first();
  await expect(badge.locator('svg')).toBeVisible();
  await expect(badge).toHaveAttribute('title', /.+/);

  await page.getByTestId(stageTestId.step('alerts')).click();
  await expect(page.locator(selector.stageGuideLink)).toHaveAttribute('href', guideLink('alerts', '/es'));
  await expect(page.locator('.stage-display')).toHaveCount(0);
  await expect(frame.getByRole('searchbox').first()).toHaveValue('Overlay');
  await frame.getByRole('button', { name: /Revisar e instalar/ }).click();
  await frame.getByRole('button', { name: 'Instalar', exact: true }).click();
  await frame.getByRole('button', { name: 'Regalo', exact: true }).click();
  const editor = frame.frameLocator('iframe[title="Stage Engine"]');
  await frame.getByLabel('Mensaje de la alerta').fill('¡Gracias {name} por {gift}!');
  await frame.getByRole('button', { name: '10 s', exact: true }).click();
  await expect(frame.getByRole('dialog')).toHaveCount(0);
  const sound = page.locator('.stage-audio');
  await page.evaluate(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.context instanceof AudioContext && this.context.state === 'running') {
        const root = document.documentElement;
        root.dataset.alertCues = String(Number(root.dataset.alertCues ?? '0') + 1);
      }
      start.apply(this, args);
    };
  });
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  const root = page.locator('html');
  const cues = Number(await root.getAttribute('data-alert-cues'));
  const notes = page.locator('.demo-notes');
  const height = await notes.evaluate(el => el.offsetHeight);
  await frame.locator('.stage-play').click();
  await expect(editor.locator('.project-title input')).toHaveValue('Regalo', { timeout: 20000 });
  await expect(editor.frameLocator('iframe').getByText('¡Gracias Luna por Rose!')).toBeVisible();
  await expect(root).toHaveAttribute('data-alert-cues', String(cues + 1));
  await expect(page.locator('.stage-display')).toHaveCount(0);
  const output = frame.locator('.stage-projection');
  await expect(output).toHaveCSS('position', 'fixed');
  await expect(output).toHaveCSS('pointer-events', 'none');
  const projection = frame.frameLocator('.stage-projection').frameLocator('iframe');
  await expect(projection.getByText('¡Gracias Luna por Rose!')).toBeVisible();
  await expect(projection.locator('[data-gift="rose"] canvas')).toBeVisible();
  expect(await notes.evaluate(el => el.offsetHeight)).toBe(height);
  expect(errors).toEqual([]);
});

test('mobile showcase fits at native size and keeps manual desktop zoom available', async ({ page }) => {
  await page.setViewportSize(viewport.mobile);
  await page.goto('landing/es/#demo');
  const iframe = page.locator(selector.stageFrame);
  await expect(stageFrame(page).locator(selector.appLayout)).toBeVisible();
  for (const width of [390, 320, 768]) {
    await page.setViewportSize({ ...viewport.mobile, width });
    await expect.poll(() => iframe.evaluate(node => {
      const box = node.getBoundingClientRect();
      return Math.abs(box.width - node.clientWidth) < 1 && box.width <= innerWidth &&
        box.width >= innerWidth * .85 && box.height >= 440;
    })).toBe(true);
  }
  await page.setViewportSize(viewport.mobile);
  const connect = page.getByTestId(stageTestId.step('feed'));
  await expect(connect).toHaveText('Conectar');
  const creator = stageFrame(page).locator('#live-handle');
  await expect(creator).toHaveValue('');
  await connect.click();
  await expect(creator).toBeFocused();
  await creator.fill('mi_canal');
  await stageFrame(page).getByRole('button', { name: 'Conectar', exact: true }).click();
  await expectFirstChatMessage(stageFrame(page));
  const layer = stageFrame(page).locator(selector.showcaseLayer);
  await expect(layer.locator('.showcase__spot')).toBeHidden();
  await expect(layer.locator('.showcase__tip')).toBeHidden();
  await expect(layer.locator('.showcase__cursor')).toHaveCSS('opacity', '0');
  await expect(layer).toHaveCSS('pointer-events', 'none');
  await expect(page.locator('.stage-display')).toHaveCount(0);
  const zoom = page.getByTestId(frameTestId.zoom);
  await zoom.selectOption('0.5');
  await expect(iframe).toHaveCSS('width', '1280px');
  await zoom.selectOption('fit');
  await expect.poll(() => iframe.evaluate(node => node.clientWidth)).toBeLessThan(768);
  const points = page.getByTestId(stageTestId.step('points'));
  await points.click();
  await expect(points).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('iframe')).toHaveCount(1);
});

test('paused hero keeps the full dot field and both ends of the wave gradient', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const prototype = CanvasRenderingContext2D.prototype;
    const clear = prototype.clearRect;
    const fill = prototype.fillRect;
    const rect = prototype.rect;
    const begin = prototype.beginPath;
    const paint = prototype.fill;
    let dots = 0, fills = 0, pending = 0, rows = 0;
    prototype.clearRect = function (...args) {
      if (this.canvas.matches('.signal canvas')) dots = fills = pending = rows = 0;
      clear.apply(this, args);
    };
    prototype.beginPath = function () {
      if (this.canvas.matches('.signal canvas')) pending = 0;
      begin.call(this);
    };
    prototype.rect = function (...args) {
      if (this.canvas.matches('.signal canvas')) pending++;
      rect.apply(this, args);
    };
    prototype.fill = function (this: CanvasRenderingContext2D, ...args: Parameters<typeof paint>) {
      paint.apply(this, args);
      if (pending && this.canvas.matches('.signal canvas')) {
        dots += pending;
        rows++;
        pending = 0;
      }
    } as typeof paint;
    prototype.fillRect = function (...args) {
      if (this.canvas.matches('.signal canvas')) this.canvas.dataset.waveBatch = [dots, rows, ++fills].join('/');
      fill.apply(this, args);
    };
  });
  await page.goto('landing/es/');
  const canvas = page.locator('.signal canvas');
  await expect(canvas).toHaveAttribute('data-playing', 'false');
  await expect(canvas).toHaveAttribute('data-wave-batch', /^\d+\/45\/1$/);
  const result = await canvas.evaluate(node => {
    const c = node as HTMLCanvasElement;
    const ctx = c.getContext('2d')!;
    const pixels = ctx.getImageData(0, 0, c.width, c.height).data;
    let cyan = 0, pink = 0, clear = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) clear++;
      if (pixels[i + 3]! < 64) continue;
      if (pixels[i + 2]! > pixels[i]! + 40) cyan++;
      if (pixels[i]! > pixels[i + 2]! + 40) pink++;
    }
    return { cyan, pink, clear, mode: ctx.globalCompositeOperation, alpha: ctx.globalAlpha,
      expected: 45 * (Math.ceil(c.clientWidth / 6) + 1), batch: c.dataset.waveBatch };
  });
  expect(result.batch).toBe(result.expected + '/45/1');
  expect(result.mode).toBe('source-over');
  expect(result.alpha).toBe(1);
  for (const count of [result.cyan, result.pink, result.clear]) expect(count).toBeGreaterThan(1000);
});

test('waves respond to pause, alert changes, visibility and reduced motion on mobile', async ({ page }) => {
  await page.setViewportSize(viewport.mobile);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('landing/es/');
  const canvas = page.locator('.signal canvas');
  const pause = page.locator('.motion-toggle');
  const pixels = () => canvas.evaluate(node => (node as HTMLCanvasElement).toDataURL());
  await expect(canvas).toHaveAttribute('data-playing', 'true');
  const first = await pixels();
  await expect.poll(async () => (await pixels()) !== first).toBe(true);
  await pause.press('Enter');
  await expect(canvas).toHaveAttribute('data-playing', 'false');
  const still = await pixels();
  await page.locator('.alert-replay').click();
  await expect(page.locator('.alert-replay .stream-alert')).toHaveAttribute('data-kind', 'follow');
  expect((await pixels()) === still).toBe(true);
  await pause.click();
  await expect(canvas).toHaveAttribute('data-playing', 'true');
  await page.locator('#features').scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('data-playing', 'false');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(canvas).toHaveAttribute('data-playing', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toHaveAttribute('data-playing', 'false');
  await expect(pause).toBeVisible();
  await expect(pause).toHaveAccessibleName(docCopy.es.resumeMotion);
  await expect(page.locator('.alert-replay .stream-alert')).toHaveCSS('animation-name', 'none');
  await pause.click();
  await expect(canvas).toHaveAttribute('data-playing', 'true');
  await expect(page.locator('.story')).toHaveAttribute('data-mode', 'live');
  await expect(page.locator('.alert-replay .stream-alert')).not.toHaveCSS('animation-name', 'none');
  await pause.click();
  await expect(canvas).toHaveAttribute('data-playing', 'false');
  await expect(page.locator('.story')).toHaveAttribute('data-mode', 'flat');
});

test('the embedded demo follows the landing theme without reloading', async ({ page }) => {
  await page.goto('landing/');
  const frame = await openStage(page);
  await expect(frame.locator(selector.appLayout)).toBeVisible();
  const src = await page.locator(selector.stageFrame).getAttribute('src');
  await page.getByRole('button', { name: docCopy.en.darkTitle, exact: true }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await expect(frame.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: docCopy.en.lightTitle, exact: true }).click();
  await expect(frame.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.locator(selector.stageFrame).getAttribute('src')).toBe(src);
});

test('the embedded demo hands vertical scroll back to the landing page', async ({ page }) => {
  await page.goto('landing/es/');
  const frame = await openStage(page);
  await expect(frame.locator(selector.appLayout)).toBeVisible();
  const start = await page.evaluate(() => window.scrollY);
  const box = await page.locator(selector.stageFrame).boundingBox();
  const bounds = defined(box, 'the stage frame bounding box');
  // Aim at the visible top of the frame: its scaled canvas is taller than the viewport.
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + 80);
  // Chromium hands the delta to the article once the frame has nothing left to scroll.
  await page.mouse.wheel(0, 400);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(start);
});

// One generated test per route so locales parallelize and name failures.
// Retired-selector / iframe-count / first-chat asserts live in
// interactive-guides.spec.ts for the localized landings; the root page
// keeps its own copies below.
for (const route of ['', 'landing/', ...docLocales.map((locale) => `landing/${locale}/`)]) {
  test(`product landing page shows the real demo and fits every viewport: ${route || 'root'}`, async ({ page }) => {
    await page.goto(route);
    const title = page.locator('h1');
    await expect(title).toHaveCount(1);
    expect(await title.evaluate((node) => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(MIN_HERO_FONT_PX);
    await expect(page.locator('#choose-your-language')).toHaveCount(0);
    await expect(page.locator(".alert-replay")).toBeVisible();
    await expect(page.locator('main a[href*="/user/"]').first()).toBeVisible();
    await expect(page.locator('main a[href*="/developer/"]').first()).toBeVisible();
    if (!route || route === 'landing/') {
      for (const retired of retiredLandingSelectors) {
        await expect(page.locator(retired)).toHaveCount(0);
      }
      await expect(page.locator('iframe')).toHaveCount(1);
      await expectFirstChatMessage(await openStage(page));
    }
    await page.setViewportSize({ ...viewport.mobile, width: 360 });
    expect(await title.evaluate((node) => parseFloat(getComputedStyle(node).fontSize))).toBeLessThanOrEqual(MAX_MOBILE_HERO_FONT_PX);
    const layout = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      viewport: innerWidth,
      overflow: [...document.querySelectorAll('main *')]
        .filter((node) => node.getBoundingClientRect().right > innerWidth + 1)
        .slice(0, 8)
        .map((node) => ({ element: node.tagName, class: node.className, right: node.getBoundingClientRect().right })),
    }));
    expect(layout.width, JSON.stringify(layout.overflow)).toBeLessThanOrEqual(layout.viewport);
    await qaScreenshot(page, `tiktools-docs-design-${route ? route.slice(0, 2) : 'root'}-mobile.png`, { fullPage: true });
    await page.setViewportSize(viewport.desktop);
    await qaScreenshot(page, `tiktools-docs-design-${route ? route.slice(0, 2) : 'root'}-desktop.png`, { fullPage: true });
  });
}

test('product landing pages honor dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('landing/');
  await expect(page.locator('html')).toHaveClass(/dark/);
  await qaScreenshot(page, 'tiktools-docs-design-root-dark.png', { fullPage: true });
  await page.goto('landing/es/');
  await expectFirstChatMessage(await openStage(page));
  await qaScreenshot(page, 'tiktools-docs-design-es-dark.png', { fullPage: true });
});

test('the alert preview mirrors edits, resets, and leaves point rules independent', async ({ page }) => {
  await page.goto('landing/es/');
  const sample = page.locator('#features');
  const hero = page.locator('.alert-replay');
  await sample.getByRole('textbox').fill('Nora');
  await sample.getByRole('slider').press('End');
  for (const alert of [hero, sample.locator('.stream-alert')]) {
    await expect(alert).toContainText('Nora');
    await expect(alert).toContainText('×20');
  }
  await page.getByRole('slider', { name: landingContent.es.rate }).press('End');
  await expect(page.locator('.points-sample output')).toHaveText('100 puntos');
  await sample.getByRole('button', { name: landingContent.es.reset }).click();
  await expect(hero).toContainText('Luna');
  await expect(hero).toContainText('×5');
  await expect(page.locator('.points-sample output')).toHaveText('100 puntos');
  await hero.press('Enter');
  await expect(hero).toBeFocused();
});

test('the alert editor replaces the active event and remembers each draft on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('landing/es/#features');
  const editor = page.locator('#features');
  const copy = landingContent.es;
  const scene = editor.locator('.sample-scene');
  const alerts = page.locator('.stream-alert');
  const follow = editor.getByRole('button', { name: copy.alertTypes.follow, exact: true });
  await follow.click();
  await expect(follow).toHaveAttribute('aria-pressed', 'true');
  await expect(editor.getByRole('slider')).toHaveCount(0);
  await editor.getByRole('textbox', { name: copy.welcome }).fill('¡Bienvenida!');
  await expect(scene).toContainText('¡Bienvenida!');
  await editor.getByRole('button', { name: copy.alertTypes.comment, exact: true }).click();
  const comment = 'W'.repeat(36);
  await editor.getByRole('textbox', { name: copy.alertTypes.comment }).fill(comment);
  await expect(alerts).toHaveCount(2);
  for (const view of await alerts.all()) {
    await expect(view).toHaveAttribute('data-kind', 'comment');
    await expect(view).toContainText(comment);
    await expect(view.locator('strong')).toHaveCount(0);
  }
  await scene.press('Enter');
  await expect(scene).toBeFocused();
  await expect(scene.locator('.stream-alert')).toHaveCount(1);
  expect(await scene.evaluate(node => node.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('.alert-replay').press('Enter');
  await expect(scene).toContainText('×5');
  await follow.click();
  await expect(scene).toContainText('¡Bienvenida!');
  await editor.getByRole('button', { name: copy.reset }).click();
  await follow.click();
  await expect(scene).toContainText(copy.followMessage);
});

test('the points dial follows the rate and number of messages, including zero and one', async ({ page }) => {
  await page.goto('landing/en/');
  const panel = page.locator('.point-example');
  const rate = panel.getByRole('slider', { name: landingContent.en.rate });
  const messages = panel.getByRole('slider', { name: landingContent.en.messages, exact: true });
  const dial = panel.locator('.earned');
  await expect(panel.locator('output')).toHaveText('20 points');
  await messages.press('Home');
  await rate.press('Home');
  await expect(panel.locator('output')).toHaveText('0 points');
  await expect(dial).toHaveAttribute('stroke-dashoffset', '100');
  await rate.press('ArrowRight');
  await expect(panel.locator('output')).toHaveText('1 point');
  await rate.press('End');
  await messages.press('End');
  await expect(dial).toHaveAttribute('stroke-dashoffset', '0');
  await expect(panel.locator('output')).toHaveText('100 points');
});

test('mobile menu supports keyboard entry and return', async ({ page }) => {
  await page.setViewportSize(viewport.mobile);
  await page.goto('');
  const toggle = page.locator('.menu-toggle');
  await toggle.press('Enter');
  await expect(page.locator('#navigation a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(page.locator('#navigation')).toBeHidden();
});
