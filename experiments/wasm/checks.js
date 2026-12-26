import { expect, test } from 'bun:test';
import { pose, vec } from '../../landing/src/stage/engine/math.ts';
import { decodePack } from '../../landing/src/stage/engine/models.ts';
import { InstanceStream } from '../../landing/src/stage/engine/renderer.ts';
import { javascript, wasm } from './kernel.js';
import { fixture } from './fixture.js';

const module = await WebAssembly.compile(await Bun.file(import.meta.dir + '/stream.wasm').arrayBuffer());
const scalarModule = await WebAssembly.compile(await Bun.file(import.meta.dir + '/scalar.wasm').arrayBuffer());
const pack = decodePack(Bun.gunzipSync(await Bun.file(import.meta.dir + '/../../landing/src/stage/models/gifts.bin').arrayBuffer()).buffer);
const mesh = pack.meshes.get('coin');

for (const [n, mixed] of [[0, false], [1, false], [64, false], [1001, true], [10000, true]]) {
  test(`n=${n}, mixed=${mixed} matches engine ranges and every packed byte`, () => {
    const { poses, camera, light, scene } = fixture(mesh, n, mixed);
    const js = javascript(scene, poses);
    const scalar = wasm(scalarModule, scene, poses);
    const simd = wasm(module, scene, poses);
    const stream = new InstanceStream();
    for (const [dy, casts] of [[0, true], [7, false], [-155, true], [1000, true], [1, true]]) {
      const instances = [];
      for (let i = 0; i < poses.length; i += 14) {
        const [px, py, pz, x, y, z, w, sx, sy, sz, r, g, b, glow] = poses.subarray(i, i + 14);
        instances.push({ at: pose(vec(px, py + dy, pz), { x, y, z, w }, vec(sx, sy, sz)), tint: vec(r, g, b), glow });
      }
      const used = stream.fill([{ pack, mesh, instances, casts }], camera, light);
      const { count, shadowFirst, shadowCount } = stream.batches[0];
      for (const { fill, ranges, rows } of [js, scalar, simd, { ...simd, fill: simd.copied }]) {
        fill(dy, casts);
        expect([...ranges]).toEqual([count, shadowFirst, shadowCount]);
        expect(Buffer.from(rows.buffer, rows.byteOffset, used * 4).equals(Buffer.from(stream.data.buffer, 0, used * 4))).toBe(true);
      }
    }
  });
}
