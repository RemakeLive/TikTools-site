import { expect, test } from 'bun:test';
import { orthographic, pose, product, random, vec, view, outside, euler } from '../../landing/src/stage/engine/math.ts';
import type { Mesh, ModelPack } from '../../landing/src/stage/engine/models.ts';
import { InstanceStream, type Draw, type Instance } from '../../landing/src/stage/engine/renderer.ts';

const mesh: Mesh = { name: 'box', first: 0, count: 3, min: vec(-1, -1, -1), size: vec(2, 2, 2) };
const pack: ModelPack = { meshes: new Map([['box', mesh]]), vertices: new ArrayBuffer(0), indices: new Uint32Array() };
const camera = orthographic(10, 1, 100);
const light = product(camera, view(vec(15, 0, 0), vec(15, 0, -1)));
const atX = (x: number): Instance => ({ at: pose(vec(x, 0, -5)) });

test('a mixed batch retains shadow-only casters and omits fully clipped instances', () => {
  const stream = new InstanceStream();
  const draw = { pack, mesh, instances: [-20, 0, 7, 18, 99].map(atX) };
  expect(stream.fill([draw], camera, light)).toBe(4 * 16);
  expect(stream.batches[0]).toEqual({ first: 0, count: 2, shadowFirst: 2, shadowCount: 2 });
  expect([0, 1, 2, 3].map(i => stream.data[16 * i + 3])).toEqual([0, 7, 7, 18]);
  expect(draw.instances.map(i => i.at.x)).toEqual([-20, 0, 7, 18, 99]);
});

test('identical passes reuse one upload, preserve glass order and exclude non-casters', () => {
  const stream = new InstanceStream();
  const draw = { pack, mesh, instances: [8, -5, 100, 2].map(atX) };
  const used = stream.fill([draw, { ...draw, glass: true }, { ...draw, casts: false }], camera, camera);
  expect(used).toBe(9 * 16);
  expect(stream.batches[0]).toEqual({ first: 0, count: 3, shadowFirst: 0, shadowCount: 3 });
  expect(stream.batches[1]!.shadowCount).toBe(0);
  expect(stream.batches[2]!.shadowCount).toBe(0);
  expect([3, 4, 5].map(i => stream.data[16 * i + 3])).toEqual([8, -5, 2]);
  expect(stream.fill([{ ...draw, instances: [] }], camera, light)).toBe(0);
  expect(stream.batches[0]!.count).toBe(0);
  expect(stream.batches[0]!.shadowCount).toBe(0);
});

test('resizing and reusing the stream retains each visible transform, tint and glow', () => {
  const stream = new InstanceStream();
  const next = random(30);
  for (const length of [1, 40, 180, 0, 4]) {
    const instances: Instance[] = Array.from({ length }, (_, i) => ({
      at: pose(vec(next() * 64 - 32, next() * 20 - 10, -20), euler(next(), next(), next()), vec(1, 1.45, 1)),
      tint: vec(i, 3, 5), glow: i + 1,
    }));
    const draws: Draw[] = [{ pack, mesh, instances }];
    const used = stream.fill(draws, camera, light);
    expect(used).toBeLessThanOrEqual(stream.data.length);
    const batch = stream.batches[0]!;
    for (const [projection, start, count] of [[camera, batch.first, batch.count], [light, batch.shadowFirst, batch.shadowCount]] as const) {
      const kept = instances.filter(({ at }) => !outside(projection, at, mesh.min, mesh.size));
      expect(count).toBe(kept.length);
      for (const [i, { at: m, tint, glow }] of kept.entries()) {
        const begin = 16 * (start + i);
        expect(stream.data.slice(begin, begin + 16)).toEqual(new Float32Array([
          m.xx, m.xy, m.xz, m.x, m.yx, m.yy, m.yz, m.y, m.zx, m.zy, m.zz, m.z, tint!.x, 3, 5, glow!,
        ]));
      }
    }
  }
});
