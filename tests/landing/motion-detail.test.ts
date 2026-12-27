import { expect, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { decodePack, POSITION_STEPS, VERTEX_BYTES } from '../../landing/src/stage/engine/models.ts';
import { resolvedRows } from '../../landing/src/stage/engine/renderer.ts';
import { stillSize } from '../../landing/src/stage/still.ts';

const bytes = Uint8Array.from(gunzipSync(readFileSync(new URL('../../landing/src/stage/models/machine.bin', import.meta.url))));
const pack = decodePack(bytes.buffer);

test('motion uses the same named parts, bounds and materials with fewer triangles', () => {
  expect(pack.meshes.size).toBe(37);
  let count = 0;
  for (const mesh of pack.meshes.values()) {
    const motion = mesh.motion ?? mesh;
    expect(motion.name).toBe(mesh.name);
    expect(motion.min).toBe(mesh.min);
    expect(motion.size).toBe(mesh.size);
    expect(motion.count).toBeGreaterThan(0);
    expect(motion.count).toBeLessThanOrEqual(mesh.count);
    count += motion.count;
    if (!mesh.motion) continue;
    expect(motion.first).toBeGreaterThanOrEqual(71_080 * 3);
    const original = new Set(pack.indices.subarray(mesh.first, mesh.first + mesh.count));
    const moved = pack.indices.subarray(motion.first, motion.first + motion.count);
    expect(moved.length).toBe(motion.count);
    if (mesh.name !== 'glass') expect(moved.every(i => original.has(i))).toBe(true);
  }
  expect(count / 3).toBeLessThan(40_000);
});

test('window rings follow the original aperture and stay inside the same volume', () => {
  const glass = pack.meshes.get('glass')!;
  const motion = glass.motion!;
  expect(motion.count / 3).toBe(480);
  const data = new DataView(pack.vertices);
  const points = new Set(pack.indices.subarray(motion.first, motion.first + motion.count));
  let outer = 0;
  for (const i of points) {
    expect(i).toBeGreaterThanOrEqual(40_842);
    const at = i * VERTEX_BYTES;
    expect(data.getUint8(at + 6)).toBe(5);
    const x = data.getUint16(at, true) / POSITION_STEPS - .5;
    const y = data.getUint16(at + 2, true) / POSITION_STEPS - .5;
    const r = Math.hypot(x, y);
    expect(r).toBeLessThan(.5001);
    if (r > .4999) outer++;
    expect(data.getUint16(at + 4, true)).toBeLessThanOrEqual(POSITION_STEPS);
  }
  expect(outer).toBe(4 * 40);
});

test('invalid motion trailers fail before submitting out-of-range geometry', () => {
  expect(() => decodePack(bytes.slice(0, -1).buffer)).toThrow();
  const header = new TextEncoder().encode(JSON.stringify([{
    name: 'part', vertices: 1, indices: 6, bytes: 6, min: [0, 0, 0], size: [1, 1, 1],
    parts: [[1, '#ffffff', 0]], motion: 3,
  }]));
  const payload = new Uint8Array(4 + header.length + 6 + 9 + 3);
  new DataView(payload.buffer).setUint32(0, header.length, true);
  payload.set(header, 4);
  payload.fill(1, 4 + header.length + 1, 4 + header.length + 6);
  payload[payload.length - 3] = 2;
  expect(() => decodePack(payload.buffer)).toThrow('Invalid motion index');
});

test('optional stills respect DPR, long side and memory budgets', () => {
  expect(stillSize(1920, 1080, 1)).toEqual({ width: 1200, height: 675 });
  expect(stillSize(390, 422, 3)).toEqual({ width: 961, height: 1040 });
  expect(stillSize(390, 422, 1)).toEqual({ width: 390, height: 422 });
  expect(stillSize(4096, 4096, 3)).toEqual({ width: 1000, height: 1000 });
});

test('single-sample stills resolve each row once and only after both neighbors exist', () => {
  for (const height of [1, 2, 15, 16, 17, 338, 675, 1040]) {
    const stride = Math.ceil(height / 16);
    let next = 0;
    for (let bottom = 0; bottom < height; bottom += stride) {
      const rendered = Math.min(height, bottom + stride);
      expect(resolvedRows(bottom, height)).toBe(next);
      while (next < resolvedRows(rendered, height)) {
        expect(Math.min(next + 1, height - 1)).toBeLessThan(rendered);
        next++;
      }
    }
    expect(next).toBe(height);
  }
});

test('all 15 rose petals keep their own open edges while moving', () => {
  function boundary({ first, count }: { first: number; count: number }) {
    const uses = new Map<number, number>();
    for (let i = first; i < first + count; i += 3) {
      for (let j = 0; j < 3; j++) {
        const a = pack.indices[i + j]!, b = pack.indices[i + (j + 1) % 3]!;
        const edge = Math.min(a, b) * 65536 + Math.max(a, b);
        uses.set(edge, (uses.get(edge) ?? 0) + 1);
      }
    }
    return [...uses].filter(([, n]) => n !== 2).sort(([a], [b]) => a - b);
  }
  let full = 0, moving = 0;
  for (let i = 1; i <= 15; i++) {
    const petal = pack.meshes.get(`petal_${i}`)!;
    const motion = petal.motion!;
    expect(boundary(motion)).toEqual(boundary(petal));
    full += petal.count / 3;
    moving += motion.count / 3;
  }
  expect(full).toBe(6720);
  expect(moving).toBeLessThan(2700);
});
