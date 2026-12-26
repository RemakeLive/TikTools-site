import { expect, test } from 'bun:test';
import { timings, cpuDelta, verify } from './metrics.mjs';

test('nearest rank includes outliers and does not replace absent GPU queries with zero', () => {
  const frames = Array.from({ length: 100 }, (_, i) => ({ total: 100 - i, gpu: null }));
  expect(timings(frames).total).toEqual([50, 95, 99]);
  expect(timings(frames).gpu).toBeNull();
  expect(timings(frames.slice(-5)).total).toEqual([3, 5, 5]);
});

test('process CPU compares only matching process IDs and reports milliseconds', () => {
  const before = [{ id: 1, type: 'renderer', cpuTime: 2 }, { id: 2, type: 'GPU', cpuTime: 1 }];
  const after = [{ id: 1, type: 'renderer', cpuTime: 2.25 }, { id: 3, type: 'GPU', cpuTime: 1 }];
  expect(cpuDelta(before, after)).toEqual({ renderer: 250 });
});

test('comparison rejects a changed backing resolution or intermediate transform', () => {
  const run = { env: { backing: [544, 306] }, meta: {}, captures: [], frames: [], signatures: [15, 29, 42] };
  expect(() => verify(run, run)).not.toThrow();
  expect(() => verify(run, { ...run, signatures: [15, 30, 42] })).toThrow('Mismatched input');
  expect(() => verify(run, { ...run, env: { backing: [400, 225] } })).toThrow('Mismatched input');
});
