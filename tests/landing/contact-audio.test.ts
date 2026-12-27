import { expect, test } from 'bun:test';
import { softImpact, texture } from '../../landing/src/stage/contact-audio.ts';

const gifts = ['coin', 'rose', 'heart', 'bubble'] as const;

test('contact sound is independent of which gift was reported first', () => {
  for (const a of gifts) for (const b of gifts) {
    expect(softImpact(a, b)).toEqual(softImpact(b, a));
    expect(texture(a, b, 100, 300)).toEqual(texture(b, a, 100, 300));
  }
});

test('the disc only rings freely against a hard surface', () => {
  expect(softImpact('coin', 'floor')).toBeUndefined();
  expect(softImpact('coin', 'coin')).toBeUndefined();
  for (const gift of ['rose', 'heart', 'bubble'] as const) {
    const floor = softImpact(gift, 'floor')!;
    const coin = softImpact(gift, 'coin')!;
    const pair = softImpact(gift, gift)!;
    expect(pair.volume).toBeLessThan(coin.volume);
    expect(coin.volume).toBeLessThan(floor.volume);
    expect(coin.cue).not.toBe(floor.cue);
    expect(floor.volume).toBeLessThan(.32 * .6);
    expect(floor.speed * .99).toBeGreaterThan(1.02);
    expect(floor.speed * 1.01).toBeLessThan(1.06);
  }
});

test('friction follows speed, ignores drift and only rolls on a hard surface', () => {
  expect(texture('coin', 'floor', 22, 20)).toBeUndefined();
  expect(texture('coin', 'floor', 20, 400)?.cue).toBe('rim');
  expect(texture('coin', 'floor', 400, 20)?.cue).toBe('scrape');
  expect(texture('coin', 'rose', 100, 400)?.cue).toBe('rustle');
  expect(texture('coin', 'heart', 100, 400)?.cue).toBe('rub');
  const slow = texture('heart', 'floor', 100, 0)!;
  const fast = texture('heart', 'floor', 600, 0)!;
  expect(fast.speed).toBeGreaterThan(slow.speed);
  expect(fast.volume).toBeGreaterThan(slow.volume);
  expect(fast).toEqual(texture('heart', 'floor', 10000, 0)!);
});
