import { expect, test } from 'bun:test';
import { FrameBudget, pixelRatio } from '../../landing/src/stage/engine/resolution.ts';

test('software stages keep more samples while moving and resolve small high-DPI stills', () => {
  expect(Math.round(1366 * pixelRatio(1366, 768, 1, true, .5))).toBe(544);
  expect(Math.round(422 * pixelRatio(390, 422, 3, true))).toBe(800);
  expect(pixelRatio(390, 422, 1, true)).toBe(1);
  for (const [w, h] of [[1366, 768], [3840, 2160], [390, 422]] as const) {
    expect(Math.max(w, h) * pixelRatio(w, h, 3, true)).toBeLessThanOrEqual(800);
  }
});

test('small hardware stages can use native phone pixels and large attachments stay bounded', () => {
  expect(pixelRatio(390, 422, 3, false)).toBe(3);
  expect(pixelRatio(390, 422, 3, false, .5)).toBe(1.25);
  const ratio = pixelRatio(3840, 2160, 2, false);
  expect(3840 * 2160 * ratio ** 2).toBeLessThanOrEqual(5_000_001);
  expect(pixelRatio(0, 0, 2, false)).toBe(2);
});

test('a single stall cannot lower detail, sustained stalls back off and clean frames recover', () => {
  const budget = new FrameBudget();
  expect(budget.sample(.4)).toBe(1);
  for (let i = 0; i < 7; i++) budget.sample(.4);
  expect(budget.quality).toBe(.5);
  for (let i = 0; i < 59; i++) budget.sample(1 / 60);
  expect(budget.quality).toBe(.5);
  expect(budget.sample(1 / 60)).toBe(.75);
  for (let i = 0; i < 60; i++) budget.sample(1 / 60);
  expect(budget.quality).toBe(1);
});
