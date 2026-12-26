import { expect, test, type Page } from '@playwright/test';
import { docCopy } from '../../docs/locales.ts';
import type { Frame } from '../../landing/src/stage/engine/frame.ts';
import { STRIDE } from '../../landing/src/stage/engine/packed.ts';
import { trackPageErrors, viewport } from './support/index.ts';

const workerScript = '**/render-worker-*.js';
const paintTimeout = 20_000; // Allow time for software WebGL compilation in CI.
test.use({ viewport: viewport.mobile, reducedMotion: 'reduce' });

async function expectStory(page: Page, source: string): Promise<void> {
  await page.locator('.story-step').first().scrollIntoViewIfNeeded();
  const canvas = page.locator('.story-stage canvas');
  await expect(canvas).toHaveAttribute('data-source', source, { timeout: paintTimeout });
  await expect.poll(() => canvas.evaluate((node: HTMLCanvasElement) => {
    const { data } = node.getContext('2d')!.getImageData(0, 0, node.width, node.height);
    let solid = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i]! > 200) solid++;
    return solid / (node.width * node.height);
  }), { timeout: paintTimeout }).toBeGreaterThan(.02);
}

for (const blocked of [false, true]) {
  test(blocked ? 'a blocked renderer worker falls back to window WebGL' : 'worker bitmaps survive a motion pause and resume', async ({ page }) => {
    test.slow();
    const errors = trackPageErrors(page);
    let attempts = 0;
    await page.route(workerScript, route => {
      attempts++;
      return blocked ? route.abort('blockedbyclient') : route.continue();
    });
    await page.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...args: Parameters<typeof draw>) {
        draw.apply(this, args);
        if (this.canvas.matches('.story-stage canvas')) this.canvas.dataset.source = args[0].constructor.name;
      } as typeof draw;
    });
    await page.goto('landing/es/?engine=worker');
    const sound = page.locator('.landing-sound-toggle');
    const motion = page.locator('.motion-toggle');
    const story = page.locator('.story');
    await expect(motion).toHaveAccessibleName(docCopy.es.resumeMotion);
    await expect(story).toHaveAttribute('data-mode', 'flat');
    await motion.press('Enter');
    await expect(motion).toHaveAccessibleName(docCopy.es.pauseMotion);
    await expectStory(page, blocked ? 'HTMLCanvasElement' : 'ImageBitmap');
    await expect(sound).toHaveAttribute('aria-pressed', 'false');
    await motion.press('Enter');
    await expect(story).toHaveAttribute('data-mode', 'flat');
    await expect(story.locator('canvas')).toHaveCount(0);
    await expect(story.locator('.story-still')).toHaveCount(7);
    await motion.press('Enter');
    await expectStory(page, blocked ? 'HTMLCanvasElement' : 'ImageBitmap');
    expect(attempts).toBe(1);
    expect(errors).toEqual([]);
  });
}

interface CoinPaint {
  heights: number[];
  resting: boolean;
  starts: number;
}

test('new coins and visible rebounds start one voice each on the corresponding worker paint', async ({ page }) => {
  test.slow();
  const errors = trackPageErrors(page);
  // Select the full scene set on SwiftShader too. Keep WebGL, frame transfers,
  // canvas presentation and Web Audio live in their respective contexts.
  await page.route(workerScript, async route => {
    const response = await route.fetch();
    await route.fulfill({ response, body: `
      const get = WebGL2RenderingContext.prototype.getParameter;
      WebGL2RenderingContext.prototype.getParameter = function (name) {
        const value = get.call(this, name);
        return typeof value === 'string' ? 'Graphics card' : value;
      };
      ${await response.text()}` });
  });
  await page.addInitScript(stride => {
    const paints: CoinPaint[] = [];
    let pending: CoinPaint | undefined;
    let presenting: CoinPaint | undefined;
    const probe = { paints, outsidePaint: 0 };
    Object.assign(window, { probe });
    // The points scene submits a single coin mesh. Read row two of its
    // transforms before transfer, then count only frames actually painted.
    const post = Worker.prototype.postMessage;
    Worker.prototype.postMessage = function (this: Worker, frame: Frame, options?: StructuredSerializeOptions) {
      if (frame.type === 'frame' && frame.groups.length === 1 && frame.groups[0]!.mesh === 'coin') {
        const { offset, count } = frame.groups[0]!;
        const heights = Array.from({ length: count }, (_, i) => frame.data[(offset + i) * stride + 7]!);
        pending = { heights, resting: frame.resting, starts: 0 };
      }
      post.call(this, frame, options);
    } as typeof post;
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (this: CanvasRenderingContext2D, ...args: Parameters<typeof draw>) {
      draw.apply(this, args);
      if (!(args[0] instanceof ImageBitmap) || !this.canvas.matches('.coins-stage canvas') || !pending) return;
      paints.push(pending);
      presenting = pending;
      pending = undefined;
      queueMicrotask(() => { presenting = undefined; });
    } as typeof draw;
    // The neighbouring pit and the controls also use this mixer. Identify
    // the actual five synthesized coin buffers without relying on durations.
    const coins = new WeakSet<AudioBuffer>();
    const track = new Set(['penny', 'nickel', 'edge', 'silver', 'heavy']);
    const set = Map.prototype.set;
    Map.prototype.set = function (key, value) {
      if (track.has(key) && value instanceof AudioBuffer) coins.add(value);
      return set.call(this, key, value);
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args: Parameters<typeof start>) {
      start.apply(this, args);
      if (!(this.context instanceof AudioContext) || !this.buffer || !coins.has(this.buffer)) return;
      if (presenting) presenting.starts++;
      else probe.outsidePaint++;
    };
  }, STRIDE);
  const read = () => (window as unknown as { probe: { paints: CoinPaint[]; outsidePaint: number } }).probe;
  const settled = (count: number) => expect.poll(async () => {
    const last = (await page.evaluate(read)).paints.at(-1);
    return last?.resting && last.heights.length === count;
  }, { timeout: paintTimeout }).toBe(true);
  await page.goto('landing/es/?engine=worker');
  const points = page.locator('.coins-stage');
  await points.scrollIntoViewIfNeeded();
  await settled(20);
  await page.locator('.motion-toggle').press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-landing-motion', 'on');
  await points.evaluate(node => node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const sound = page.locator('.landing-sound-toggle');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.point-example input').first().fill('3');
  await settled(30);
  const { paints, outsidePaint } = await page.evaluate(read);
  expect(outsidePaint).toBe(0);
  const floors = paints.at(-1)!.heights;
  // Ten newly appended coins. A rebound counts again only if its lift was
  // actually shown. Derive contacts from the final pose, independent of FPS.
  const hits = paints.map(({ heights }, frame) => heights.reduce((n, y, i) =>
    n + Number(i >= 20 && y === floors[i] && paints[frame - 1]?.heights[i] !== y), 0));
  expect(hits.reduce((sum, count) => sum + count, 0)).toBeGreaterThanOrEqual(10);
  expect(paints.map(paint => paint.starts)).toEqual(hits);
  expect(errors).toEqual([]);
});
