import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { Body, World } from '../../landing/src/stage/engine/physics.ts';
import { giftShape, giftKinds } from '../../landing/src/stage/gifts.ts';
import { outside, perspective, pose, product, random, transform, vec, view } from '../../landing/src/stage/engine/math.ts';
import { decodePack } from '../../landing/src/stage/engine/models.ts';

describe('rendering hot paths preserve baseline output', () => {
  // Baseline byte hashes from the committed meshes and decoder at cce3d77.
  const expected = {
    gifts: 'c532a0d5a9efe44915afcef45eabe18f19fb466c2298b43d0b6e749c3a88a7f7',
    machine: '9840750a600bf24abcbf5dddbe116c718fa550bcd063b0eed17f58af36baeff1',
    shelf: '8a4e3d670463af8e7814e9927454beef94e17e76481b8ed27f4bc61567a83884',
  };
  for (const [name, hash] of Object.entries(expected)) {
    test(`decodes ${name} with identical packed vertices and indices`, () => {
      const bytes = gunzipSync(readFileSync(new URL(`../../landing/src/stage/models/${name}.bin`, import.meta.url)));
      const source = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      // Run twice to exercise both cached and uncached coordinates.
      for (let i = 0; i < 2; i++) {
        const pack = decodePack(source);
        expect(pack.indices).toBeInstanceOf(Uint16Array);
        // Compare values in the original 32-bit layout against the unchanged hashes.
        // The original model is the prefix. Extra motion-only ranges are
        // verified separately and must never alter any full-detail byte.
        const vertexBytes = name === 'machine' ? 40_842 * 16 : pack.vertices.byteLength;
        const count = name === 'machine' ? 71_080 * 3 : pack.indices.length;
        expect([...pack.meshes.values()].reduce((sum, mesh) => sum + mesh.count, 0)).toBe(count);
        const widened = new Uint32Array(pack.indices.subarray(0, count));
        expect(createHash('sha256').update(new Uint8Array(pack.vertices, 0, vertexBytes)).update(new Uint8Array(widened.buffer)).digest('hex')).toBe(hash);
      }
    });
  }

  test('reserves the primitive restart index even when individual meshes fit in 16 bits', () => {
    const entry = (name: string, vertices: number) => ({
      name, vertices, indices: 1, min: [0, 0, 0], size: [1, 1, 1], parts: [[vertices, '#ffffff', 0]],
    });
    for (const base of [65534, 65535]) {
      const header = new TextEncoder().encode(JSON.stringify([entry('first', base), entry('last', 1)]));
      const bytes = new Uint8Array(4 + header.length + 2 + (base + 1) * 9);
      new DataView(bytes.buffer).setUint32(0, header.length, true);
      bytes.set(header, 4);
      const pack = decodePack(bytes.buffer);
      expect(pack.indices.BYTES_PER_ELEMENT).toBe(base === 65534 ? 2 : 4);
      expect(Array.from(pack.indices)).toEqual([0, base]);
    }
  });

  test('keeps fixed-seed 60-body collision trajectories unchanged', () => {
    const next = random(777);
    const world = new World();
    world.left = 0;
    world.right = 390;
    world.depth = 50;
    world.floor = 0;
    for (let i = 0; i < 60; i++) {
      const body = new Body(giftShape(giftKinds[i % 4]!, .42), vec(next() * 360 + 15, next() * 900 + 20, (next() - .5) * 60));
      body.velocity.y = -next() * 200;
      world.bodies.push(body);
    }
    for (let i = 0; i < 180; i++) world.step(1 / 60);
    // Quantities are compared to the same fixed-step baseline, not a timing threshold.
    // Floating point math can vary across engines, so use Bun's reference only here.
    const states = world.bodies.map(body => [body.position, body.rotation, body.velocity, body.spin]);
    const hash = createHash('sha256').update(JSON.stringify(states)).digest('hex');
    expect(hash).toBe('fb47bfb20934d284da8c7a754643b52bbf4ce297962a118b13caf9105053be2d');
  });
});

test('culling never drops a box that has a corner in view', () => {
  const next = random(5);
  let culled = 0;
  for (let i = 0; i < 4000; i++) {
    const spread = () => (next() - .5) * 600;
    const m = product(perspective(.42, .5 + next() * 2, 20, 900), view(vec(spread(), spread(), 400), vec(spread() / 4, spread() / 4, 0)));
    const half = next() * Math.PI;
    const at = pose(vec(spread(), spread(), spread()), { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) }, .3 + next() * 2);
    const min = vec(-next() * 40, -next() * 40, -next() * 40);
    const size = vec(next() * 80, next() * 80, next() * 80);
    if (!outside(m, at, min, size)) continue;
    culled++;
    for (let corner = 0; corner < 27; corner++) {
      const p = transform(at, vec(min.x + size.x * (corner % 3) / 2, min.y + size.y * (Math.floor(corner / 3) % 3) / 2, min.z + size.z * Math.floor(corner / 9) / 2));
      const clip = [0, 1, 2, 3].map(row => m[row]! * p.x + m[row + 4]! * p.y + m[row + 8]! * p.z + m[row + 12]!);
      expect(clip.slice(0, 3).every(value => Math.abs(value) <= clip[3]!)).toBe(false);
    }
  }
  expect(culled).toBeGreaterThan(500);
});

test('the pour recorded in slices equals the pour recorded at once', async () => {
  const { pourCoins, recordPour } = await import('../../landing/src/stage/pour.ts');
  const slices = recordPour();
  let step = slices.next();
  let count = 0;
  while (!step.done) { count++; step = slices.next(); }
  const whole = pourCoins();
  expect(count).toBeGreaterThan(100);
  expect(step.value.contacts).toEqual(whole.contacts);
  expect(step.value.at(1.3)).toEqual(whole.at(1.3));
});
