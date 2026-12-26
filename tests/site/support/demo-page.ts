import { testMessage } from './test-message.ts';
import { expect, type Frame, type FrameLocator, type Page } from '@playwright/test';
import { demoLimits } from '../../../docs/.vizepress/theme/demo/contract.ts';
import { demoTestId } from '../../../docs/.vizepress/theme/demo/test-ids.ts';
import { FIRST_CHAT_MESSAGE } from './constants.ts';
import { selector } from './selectors.ts';
import { defined } from '../../shared/index.ts';

/** Pending RPC count reported by the demo metrics output. -1 until the metrics exist. */
export async function pendingRequests(page: Page | Frame): Promise<number> {
  const text = await page.getByTestId(demoTestId.metrics).textContent();
  if (!text) return -1;
  const metrics: { client?: { pending?: number } } = JSON.parse(text);
  return metrics.client?.pending ?? -1;
}

/** Every simulated RPC has completed. */
export async function expectSettled(page: Page | Frame): Promise<void> {
  await expect.poll(() => pendingRequests(page), { message: 'Every demo RPC must settle' }).toBe(0);
}

/** Simulated events played so far, from the demo metrics. */
export async function playedTicks(page: Page | Frame): Promise<number> {
  const text = await page.getByTestId(demoTestId.metrics).textContent();
  if (!text) return 0;
  const metrics: { host?: { ticks?: number } } = JSON.parse(text);
  return metrics.host?.ticks ?? 0;
}

/** Text of the demo event counter after `played` simulated events, e.g. `2 / 300`. */
export const eventCountText = (played: number): string => `${played} / ${demoLimits.maxTicks}`;

export const stageFrame = (page: Page): FrameLocator => page.frameLocator(selector.stageFrame);

/** Scrolls to the landing's demo, which loads only once it gets near the window. */
export async function openStage(page: Page): Promise<FrameLocator> {
  await page.locator(selector.stageFrame).scrollIntoViewIfNeeded();
  const frame = stageFrame(page);
  const creator = frame.locator('#live-handle');
  await expect(creator).toHaveValue('');
  await creator.fill('sample_creator');
  const language = await frame.locator('html').getAttribute('lang');
  const name = testMessage(language ?? 'en', 'connection.connect');
  await frame.getByRole('button', { name, exact: true }).first().click();
  return frame;
}

/** The landing's embedded demo shows its first scripted chat message. */
export async function expectFirstChatMessage(frame: FrameLocator | Page): Promise<void> {
  await expect(frame.locator(selector.liveFeed)).toContainText(FIRST_CHAT_MESSAGE);
}

/** Content frame of an on-demand documentation panel, once its app is mounted and chrome is hidden. */
export async function readyPanelFrame(page: Page): Promise<Frame> {
  const iframe = page.locator(selector.panelFrame);
  // Firefox defers a loading="lazy" demo until it approaches the viewport.
  await iframe.scrollIntoViewIfNeeded();
  const element = await iframe.elementHandle();
  const frame = await element?.contentFrame();
  expect(frame, 'The on-demand iframe should own a browsing context').toBeTruthy();
  await expect(defined(frame).locator(selector.appLayout)).toBeVisible();
  await expect(defined(frame).locator(selector.demoControls)).toBeHidden();
  return defined(frame);
}
