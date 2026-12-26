import { expect, test } from 'bun:test';
import { summary, difference } from '../../experiments/hardware/metrics.mjs';
import { poseWindow, summarizePoses } from '../../scripts/engine-bench/poses.mjs';
import { requireAdapter } from '../../experiments/hardware/software.mjs';

test('hardware-only comparisons reject software, missing and masked adapters and uncertain WebGPU fallback state', () => {
  for (const adapter of [undefined, 'WebKit WebGL', 'ANGLE SwiftShader Device', 'llvmpipe', 'Microsoft Basic Render Driver']) {
    expect(() => requireAdapter('filtered', { adapter })).toThrow('Hardware not verified');
  }
  for (const fallback of [true, undefined, null]) {
    expect(() => requireAdapter('gpuFull', { adapter: 'example', fallback })).toThrow('Hardware not verified');
  }
  expect(() => requireAdapter('gpu', { adapter: 'example', fallback: false })).not.toThrow();
  expect(() => requireAdapter('published', { adapter: 'example', lightweight: true })).toThrow('Hardware not verified');
});

test('pose age excludes late completions and distinguishes a canceled slot from a queued slot', () => {
  const poses = [
    { id: 0, offered: 0, accepted: 1, submitted: 2, age: 2 },
    { id: 1, offered: 1, accepted: 2, canceled: 3 },
    { id: 2, offered: 2, accepted: 3, submitted: 6, age: 4 },
    { id: 3, offered: 3, accepted: 4, canceled: 7 },
  ];
  expect(summarizePoses(poses, 5)).toEqual({
    offered: 4, accepted: 4, submitted: 1, canceled: 1, pending: 2, age: [2, 2, 2],
  });
  expect(summarizePoses(poses, 7)).toEqual({
    offered: 4, accepted: 4, submitted: 2, canceled: 2, pending: 0, age: [2, 4, 4],
  });
});

test('fixed scroll window counts unique submitted poses and keeps a late final rAF separate', () => {
  const trace = { start: 10, end: 130, poses: [
    { offered: 10, accepted: 10, submitted: 15, age: 5 },
    { offered: 20, accepted: 21, submitted: 22, age: 2 },
    { offered: 23, accepted: 23, submitted: 110, age: 87 },
    { offered: 110, accepted: 111, canceled: 112 },
  ] };
  expect(poseWindow(trace, 100)).toEqual({
    offered: 3, accepted: 3, canceled: 0, submitted: 2, pending: 1, age: [2, 5, 5],
    interval: [7, 7, 7], leading: 5, trailing: 88, longestGap: 88, overrun: 20,
  });
  expect(poseWindow({ ...trace, poses: [] }, 100).longestGap).toBe(100);
  expect(() => poseWindow(trace, 130)).toThrow('Incomplete scroll window');
});

test('high percentiles use nearest ranks and missing timers stay unavailable', () => {
  expect(summary([null, undefined, NaN])).toEqual({ n: 0, p50: null, p95: null, p99: null, worst: null });
  expect(summary(Array.from({ length: 100 }, (_, i) => 100 - i))).toEqual({ n: 100, p50: 50, p95: 95, p99: 99, worst: 100 });
});

test('compare premultiplied colors and silhouettes independently and reject empty output', () => {
  const original = Uint8Array.of(20, 0, 0, 100, 0, 0, 0, 0);
  const changed = Uint8Array.of(16, 0, 0, 100, 0, 0, 0, 12);
  expect(difference(original, changed)).toEqual({ visible: 2, changed: 2, outliers: 1, peak: 12, mae: 2, silhouetteIoU: .5 });
  expect(() => difference(original, new Uint8Array(8))).toThrow('Empty output');
  expect(() => difference(original, new Uint8Array(4))).toThrow('Mismatched');
});
