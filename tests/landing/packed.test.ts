import { expect, test } from 'bun:test';
import { euler, orthographic, pose, product, random, vec, view } from '../../landing/src/stage/engine/math.ts';
import type { Mesh, ModelPack } from '../../landing/src/stage/engine/models.ts';
import { STRIDE, writeInstance } from '../../landing/src/stage/engine/packed.ts';
import { InstanceStream, type Draw, type Instance } from '../../landing/src/stage/engine/renderer.ts';

const mesh: Mesh = { name: 'box', first: 0, count: 3, min: vec(-1, -4, -2), size: vec(2, 3, 4) };
const pack: ModelPack = { meshes: new Map([['box', mesh]]), vertices: new ArrayBuffer(0), indices: new Uint32Array() };
const camera = orthographic(12, 1, 100);
const light = product(camera, view(vec(15, 0, 0), vec(15, 0, -1)));

test('packed draws retain both frusta, ordering, offsets, tint and glow when storage is reused', () => {
  const rand = random(31);
  const reference = new InstanceStream(), packed = new InstanceStream();
  for (const count of [0, 1, 128, 4096, 7, 19]) {
    const instances: Instance[] = Array.from({ length: count }, (_, i) => ({
      at: pose(vec(rand() * 50 - 20, rand() * 28 - 14, -15), euler(rand(), rand(), rand()), vec(1, .3, 2)),
      glow: i, tint: vec(rand(), .6, .7),
    }));
    const data = new Float32Array((count + 3) * STRIDE).fill(NaN);
    instances.forEach((item, i) => writeInstance(data, (i + 2) * STRIDE, item));
    const original: Draw = { mesh, pack, instances };
    const dense: Draw = { ...original, instances: [], packed: { data, count, offset: 2 } };
    for (const sun of [camera, light]) {
      const draws = (d: Draw) => [original, d, { ...d, glass: true }, { ...d, casts: false }];
      const length = reference.fill(draws(original), camera, sun);
      expect(packed.fill(draws(dense), camera, sun)).toBe(length);
      expect(packed.batches).toEqual(reference.batches);
      expect(packed.data.subarray(0, length)).toEqual(reference.data.subarray(0, length));
    }
  }
});

test('reject invalid packed ranges before allocation', () => {
  const stream = new InstanceStream();
  const data = new Float32Array(STRIDE);
  for (const [offset, count] of [[-1, 0], [0, -2], [0, 1.1], [0, Infinity], [1, 1]] as const) {
    expect(() => stream.fill([{ mesh, pack, instances: [], packed: { data, offset, count } }], camera, light)).toThrow();
  }
});
