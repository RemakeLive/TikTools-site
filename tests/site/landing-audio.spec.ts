import { expect, test } from '@playwright/test';
import { storyContent } from '../../landing/src/story-content.ts';

test.use({ hasTouch: true, isMobile: true, reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });

interface Played {
  buffer: number;
  stereo: boolean;
  time: number;
  duration: number;
  rate: number;
  audible: boolean;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const played: Played[] = [];
    const buffers: AudioBuffer[] = [];
    Object.assign(window, { played });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args: Parameters<AudioBufferSourceNode['start']>) {
      start.apply(this, args);
      if (!(this.context instanceof AudioContext) || !this.buffer) return;
      const buffer = this.buffer;
      if (!buffers.includes(buffer)) buffers.push(buffer);
      const left = buffer.getChannelData(0);
      const right = buffer.numberOfChannels === 2 ? buffer.getChannelData(1) : undefined;
      played.push({
        buffer: buffers.indexOf(buffer),
        stereo: !!right && left.some((value, i) => Math.abs(value - right[i]!) > .001),
        time: args[0] ?? this.context.currentTime,
        duration: this.buffer.duration,
        rate: this.playbackRate.value,
        audible: left.some(value => Math.abs(value) > .01),
      });
    };
  });
  await page.goto('landing/es/');
});

function readPlayed(): Played[] {
  return (window as unknown as { played: Played[] }).played;
}

test('a full static points change schedules every coin with distinct, evenly spaced attacks', async ({ page }) => {
  const rate = page.locator('.point-example input').first();
  await rate.fill('0');
  const sound = page.locator('.landing-sound-toggle');
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.point-example').scrollIntoViewIfNeeded();
  await rate.fill('10');
  await expect(page.locator('.point-example output')).toHaveText('100 puntos');
  const coins = await page.evaluate(readPlayed);
  expect(coins).toHaveLength(100);
  expect(coins.every(c => c.audible)).toBe(true);
  expect(new Set(coins.map(c => c.duration / c.rate)).size).toBeGreaterThan(1);
  const spacing = coins[1]!.time - coins[0]!.time;
  expect(spacing).toBeGreaterThan(0);
  expect(coins.every((c, i) => Math.abs(c.time - coins[0]!.time - i * spacing) < 1e-5)).toBe(true);
});

test('repeated accepted bench actions vary the strike and the control click', async ({ page }) => {
  const bench = page.locator('.bench');
  await bench.getByText('0 s', { exact: true }).tap();
  const sound = page.locator('.bench-sound');
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  const send = bench.getByRole('button', { name: storyContent.es.bench.throw.gift });
  for (let i = 0; i < 3; i++) await send.tap();
  const cues = await page.evaluate(readPlayed);
  expect(cues).toHaveLength(45);
  const bells = cues.filter(cue => cue.duration > 1.4);
  expect(bells).toHaveLength(3);
  expect(new Set(bells.map(cue => cue.duration)).size).toBe(3);
  expect(cues[0]!.rate).not.toBe(cues[15]!.rate);
});

test('editor auditions and replays the selected stereo alert and shares mute with the header', async ({ page }) => {
  const sound = page.locator('.editor-audio');
  const replay = page.locator('.sample-scene');
  await replay.tap();
  expect(await page.evaluate(readPlayed)).toHaveLength(0);
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await replay.tap();
  for (const kind of ['follow', 'comment']) {
    await page.locator(`.alert-types button[data-kind="${kind}"]`).tap();
    await replay.tap();
  }
  const cues = await page.evaluate(readPlayed);
  expect(cues.map(cue => cue.buffer)).toEqual([0, 0, 1, 1, 2, 2]);
  expect(cues.every(cue => cue.audible && cue.stereo)).toBe(true);
  await page.locator('.landing-sound-toggle').tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await replay.tap();
  expect(await page.evaluate(readPlayed)).toHaveLength(6);
});

test('the initial pour, lift, single coin and stack have separate sounds', async ({ page }) => {
  const sound = page.locator('.landing-sound-toggle');
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  const section = page.locator('.point-example');
  await section.scrollIntoViewIfNeeded();
  await expect.poll(async () => (await page.evaluate(readPlayed)).length).toBe(1);
  const rate = section.locator('input').first();
  const messages = section.locator('input').last();
  await messages.fill('9');
  await rate.fill('1');
  await messages.fill('10');
  await rate.fill('2');
  const cues = await page.evaluate(readPlayed);
  expect(cues.every(cue => cue.audible)).toBe(true);
  expect(cues).toHaveLength(14);
  expect(cues[0]!.duration).toBeGreaterThan(.7);
  expect(cues[1]!.rate).toBeLessThan(.85);
  expect(cues[3]!.duration).toBeGreaterThan(cues[5]!.duration);
  expect(cues[4]!.buffer).toBe(cues[0]!.buffer);
  await sound.tap();
  await messages.fill('5');
  await rate.fill('3');
  expect(await page.evaluate(readPlayed)).toHaveLength(14);
});
