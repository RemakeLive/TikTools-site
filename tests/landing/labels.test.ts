import { expect, test } from 'bun:test';
import { LabelAtlas, MAX_LABELS } from '../../landing/src/stage/engine/labels.ts';
import { pose, vec } from '../../landing/src/stage/engine/math.ts';
import type { Draw, Shot } from '../../landing/src/stage/engine/renderer.ts';
import { studioLight } from '../../landing/src/stage/look.ts';

const shot: Shot = {
  camera: { eye: vec(0, 0, 10), target: vec(), fov: 1, near: 1, far: 100 },
  light: studioLight(vec(), false), focus: { center: vec(), radius: 100 },
};

function fixture() {
  const images = new Map<number, HTMLCanvasElement>();
  const mesh = { name: 'label', first: 0, count: 3, min: vec(-1, -1, -1), size: vec(2, 2, 2) };
  const pack = { meshes: new Map(), vertices: new ArrayBuffer(48), indices: new Uint32Array([0, 1, 2]) };
  const draws: Draw[] = [0, 20, 1, 2].map((x, id) => {
    images.set(id, { width: 460, height: 340 } as HTMLCanvasElement);
    return {
      pack, mesh, instances: [{ at: pose(vec(x, 0, 0)), tint: vec(.2, .3, .4), glow: .3 * id }],
      picture: { texture: id, across: [1, 0, 0, 0], upward: [0, 1, 0, 0] },
    };
  });
  const calls = { uploads: [] as number[], mips: 0, deleted: 0, active: -1, failed: false, levels: 0 };
  const gl = {
    TEXTURE3: 3, TEXTURE1: 1, NO_ERROR: 0, TEXTURE_2D_ARRAY: 23,
    createTexture: () => ({}), bindTexture() {}, pixelStorei() {}, texParameteri() {}, getExtension() {},
    activeTexture(unit: number) { calls.active = unit; },
    texStorage3D(_target: number, levels: number) { calls.levels = levels; },
    texSubImage3D(_target: number, _level: number, _x: number, _y: number, layer: number) { calls.uploads.push(layer); },
    generateMipmap(target: number) { expect(target).toBe(23); calls.mips++; },
    deleteTexture() { calls.deleted++; },
    getError() { return calls.failed ? 1 : 0; },
  };
  const atlas = new LabelAtlas(gl as unknown as WebGL2RenderingContext);
  const submit = (batch = draws) => atlas.batch(batch, images, shot, 1);
  return { images, draws, atlas, calls, submit };
}

test('a persistent array preserves instance order, tint and glow when the camera culls a middle layer', () => {
  const { draws, submit, calls, atlas, images } = fixture();
  const batch = submit()!;
  expect(batch).toHaveLength(1);
  expect(batch[0]!.instances).toEqual(draws.flatMap(draw => draw.instances));
  expect(Array.from(batch[0]!.picture!.layers!.subarray(0, 3))).toEqual([0, 2, 3]);
  expect(submit()![0]!.picture!.texture).toBe(batch[0]!.picture!.texture);
  expect(calls.uploads).toEqual([0, 1, 2, 3]);
  expect(calls.levels).toBe(9);
  expect(calls.mips).toBe(1);
  expect(calls.active).toBe(1);
  atlas.changed(images.get(2)!);
  expect(submit()![0]!.picture!.texture).toBe(batch[0]!.picture!.texture);
  expect(calls.uploads).toEqual([0, 1, 2, 3, 2]);
  expect(calls.mips).toBe(2);
  atlas.invalidate(images.get(2));
  expect(calls.deleted).toBe(1);
  expect(submit()![0]!.picture!.texture).not.toBe(batch[0]!.picture!.texture);
  expect(calls.mips).toBe(3);
});

test('unsupported or mismatched draws fall back without uploading, losing or reordering labels', () => {
  const { images, draws, submit, calls } = fixture();
  const first = draws[0]!;
  const picture = first.picture!;
  for (const change of [{ glass: true }, { casts: false }, { instances: [] }, { mesh: { ...first.mesh } },
    { picture: { ...picture, area: [0, 0, 1, 1] as const } }, { picture: undefined }]) {
    expect(submit([first, { ...first, ...change } as Draw])).toBeUndefined();
  }
  expect(submit(Array(MAX_LABELS + 1).fill(first))).toBeUndefined();
  images.get(1)!.width++;
  expect(submit()).toBeUndefined();
  expect(calls.uploads).toEqual([]);
});

test('a failed array upload releases its texture, restores the picture unit and stays on ordinary draws', () => {
  const { calls, submit } = fixture();
  calls.failed = true;
  expect(submit()).toBeUndefined();
  expect(calls.deleted).toBe(1);
  expect(calls.active).toBe(1);
  calls.failed = false;
  expect(submit()).toBeUndefined();
  expect(calls.mips).toBe(1);
});
