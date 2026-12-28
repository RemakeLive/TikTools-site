import { expect, test } from 'bun:test';
import { demoInView } from '../../landing/src/demo-visibility.ts';

const sample = (height: number) => ({ boundingClientRect: { height: 693 }, intersectionRect: { height } });

test('an anchor scroll starts the demo after the last crossing brings it into view', () => {
  expect(demoInView([sample(540), sample(693)], 844)).toBe(true);
});

test('scrolling away in the same batch cancels the countdown', () => {
  expect(demoInView([sample(693), sample(540)], 844)).toBe(false);
});

test('a short screen uses its available height and a hidden demo stays paused', () => {
  expect(demoInView([sample(400)], 400)).toBe(true);
  expect(demoInView([sample(0)], 0)).toBe(false);
  expect(demoInView([], 844)).toBe(false);
});
