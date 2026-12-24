import { describe, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { Body, World } from '../../landing/src/stage/physics.ts';
import { giftShape, giftKinds } from '../../landing/src/stage/gifts.ts';
import { random, vec } from '../../landing/src/stage/math.ts';
import { decodePack } from '../../landing/src/stage/models.ts';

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
        expect(createHash('sha256').update(new Uint8Array(pack.vertices)).update(new Uint8Array(pack.indices.buffer)).digest('hex')).toBe(hash);
      }
    });
  }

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
