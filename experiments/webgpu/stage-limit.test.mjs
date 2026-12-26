import { expect, test } from 'bun:test';
import { join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { ScreenLod } from '../../landing/src/stage/engine/lod.ts';
import { decodePack } from '../../landing/src/stage/engine/models.ts';

const stage = resolve(import.meta.dir, '../../landing/src/stage');
const built = await Bun.build({
  entrypoints: [join(import.meta.dir, 'stage-limit.mjs'), resolve(import.meta.dir, '../../scripts/engine-bench/grid.mjs')],
  target: 'browser',
  plugins: [{ name: 'stage', setup(builder) {
    builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
  } }],
});
if (!built.success) throw Error(String(built.logs));
async function load(name) {
  const file = built.outputs.find(out => out.path.endsWith('/' + name + '.js'));
  return import('data:text/javascript;base64,' + Buffer.from(await file.arrayBuffer()).toString('base64'));
}
const { gridPack } = await load('stage-limit');
const { grid } = await load('grid');
const machine = decodePack(new Uint8Array(gunzipSync(await Bun.file(join(stage, 'models/machine.bin')).arrayBuffer())).buffer);
const label = pack => pack.meshes.get('cartridge_label');
const limits = { shadowSize: 512, pixels: .08, texels: .25 };
const width = 544, height = 306;

test('one GPU mesh matches the WebGL camera and shadow choice across seeded poses', () => {
  for (const [count, triangles] of [[1000, 60], [5000, 44], [10000, 44], [100000, 28]]) {
    const config = { width, height, count, packed: true, mixed: count === 5000 };
    const scene = grid({ machine }, config);
    const chosen = gridPack(machine, scene.frame(0).shot, config, limits);
    const mesh = label(chosen);
    expect(mesh.count / 3).toBe(triangles);
    expect(mesh.min).toBe(label(machine).min);
    expect(mesh.size).toBe(label(machine).size);
    const lod = new ScreenLod(limits.pixels, limits.texels);
    for (const index of [0, 17, 71, 123]) {
      const { shot, draws } = scene.frame(index);
      const actual = lod.select(shot, draws, width, height, limits.shadowSize);
      expect(actual).toHaveLength(1);
      expect(actual[0].mesh).toEqual(mesh);
      expect(actual[0].pack.vertices).toEqual(chosen.vertices);
      expect(actual[0].pack.indices).toEqual(chosen.indices);
    }
  }
});

test('retain full detail for potential clip intersections or strict shadow limits', () => {
  const config = { width, height, count: 1000, packed: true };
  const { shot } = grid({ machine }, config).frame(0);
  for (const clip of [{ near: 5.86 }, { far: 6.14 }]) {
    const changed = { ...shot, camera: { ...shot.camera, ...clip } };
    expect(gridPack(machine, changed, config, limits)).toBe(machine);
  }
  expect(gridPack(machine, shot, config, { ...limits, texels: .01 })).toBe(machine);
  expect(gridPack(machine, shot, config, { ...limits, pixels: .01 })).toBe(machine);
  expect(() => gridPack(machine, shot, { ...config, count: 0 }, limits)).toThrow(RangeError);
});
