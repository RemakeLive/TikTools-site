import { expect, mock, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { orthographic, pose, product, vec, view } from '../../landing/src/stage/engine/math.ts';
import { decodePack, type Mesh, type ModelPack } from '../../landing/src/stage/engine/models.ts';
import { STRIDE, writeInstance } from '../../landing/src/stage/engine/packed.ts';
import { InstanceStream, Renderer, type Draw } from '../../landing/src/stage/engine/renderer.ts';
import { ShadowCache } from '../../landing/src/stage/engine/shadow.ts';

const mesh: Mesh = { name: 'box', first: 0, count: 3, min: vec(-1, -1, -1), size: vec(2, 2, 2) };
const pack: ModelPack = { meshes: new Map(), vertices: new ArrayBuffer(0), indices: new Uint32Array() };
const eye = orthographic(6, 1, 100);
const sun = product(eye, view(vec(8, 0, 0), vec(8, 0, -1)));
const at = (x: number) => ({ at: pose(vec(x, 0, -5)) });

test('shadow key follows light-visible rows through camera repacking and ignores receiver-only changes', () => {
  const cache = new ShadowCache();
  const stream = new InstanceStream();
  const caster: Draw = { mesh, pack, instances: [at(-2), at(4), at(10)] };
  const draws = [caster, { ...caster, glass: true }, { ...caster, casts: false }];
  stream.fill(draws, eye, sun);
  expect(stream.batches[0]!.shadowFirst).toBe(2);
  expect(cache.reuse(sun, false, draws, stream)).toBe(false);
  cache.store(sun, false, draws, stream);
  caster.instances[0] = at(-4); // Not a caster from the light's point of view.
  caster.instances[1] = { ...at(4), glow: 2, tint: vec(.3, .5, .2) };
  stream.fill([caster], sun, sun);
  expect(stream.batches[0]!.shadowFirst).toBe(0);
  expect(cache.reuse(sun.slice(), false, [caster], stream)).toBe(true);
  caster.instances[2]!.at.z += .001; // Off camera but can still cast onto a receiver.
  stream.fill([caster], eye, sun);
  expect(cache.reuse(sun, false, [caster], stream)).toBe(false);
  caster.instances[2] = at(10);
  stream.fill([caster], eye, sun);
  // No store after the miss, as would happen if a draw failed after gl.clear.
  expect(cache.reuse(sun, false, [caster], stream)).toBe(false);
});

test('projection, filter, geometry, caster membership and packed transforms invalidate independently', () => {
  const cache = new ShadowCache();
  const stream = new InstanceStream();
  const data = new Float32Array(STRIDE * 3);
  writeInstance(data, STRIDE, at(6));
  writeInstance(data, STRIDE * 2, at(7));
  const draw: Draw = { mesh, pack, instances: [], packed: { data, offset: 1, count: 2 } };
  const store = () => {
    stream.fill([draw], eye, sun);
    cache.store(sun, false, [draw], stream);
    expect(cache.reuse(sun, false, [draw], stream)).toBe(true);
  };
  store();
  expect(cache.reuse(eye, false, [draw], stream)).toBe(false);
  store();
  expect(cache.reuse(sun, true, [draw], stream)).toBe(false);
  for (const change of [{ mesh: { ...mesh } }, { pack: { ...pack } }, { casts: false }, { glass: true },
    { packed: { data, offset: 1, count: 1 } }]) {
    store();
    const next = [{ ...draw, ...change }];
    stream.fill(next, eye, sun);
    expect(cache.reuse(sun, false, next, stream)).toBe(false);
  }
  store();
  expect(cache.reuse(sun, false, [], stream)).toBe(false);
  store();
  data[2 * STRIDE + 11] = -5.001;
  stream.fill([draw], eye, sun);
  expect(cache.reuse(sun, false, [draw], stream)).toBe(false);
});

test('oversized and non-finite inputs always draw without reviving stale keys', () => {
  const cache = new ShadowCache();
  const stream = new InstanceStream();
  const draw: Draw = { mesh, pack, instances: [at(4)] };
  stream.fill([draw], eye, sun);
  cache.store(sun, false, [draw], stream);
  const many = [{ ...draw, instances: Array(1000).fill(at(4)) }];
  stream.fill(many, eye, sun);
  cache.store(sun, false, many, stream);
  expect(cache.reuse(sun, false, many, stream)).toBe(false);
  stream.fill([draw], eye, sun);
  expect(cache.reuse(sun, false, [draw], stream)).toBe(false);
  stream.data[0] = Infinity;
  cache.store(sun, false, [draw], stream);
  expect(cache.reuse(sun, false, [draw], stream)).toBe(false);
});

// Count API submissions from the production renderer without timing a mock driver.
mock.module('../../landing/src/stage/motion.ts', () => ({ dark: { value: false } }));
test('Machine pointer motion reuses the map only when opted in, then moving gears force a redraw', async () => {
  const { Machine } = await import('../../landing/src/stage/machine.ts');
  const file = Bun.file(new URL('../../landing/src/stage/models/machine.bin', import.meta.url));
  const machine = decodePack(new Uint8Array(gunzipSync(await file.arrayBuffer())).buffer);
  for (const shadowWork of [undefined, true]) {
    const scene = new Machine(machine, pack);
    scene.target = 1;
    scene.jump();
    let shadow = false, casters = 0, colors = 0;
    const gl = new Proxy({
      getParameter: () => 'test',
      createShader: () => ({}),
      createFramebuffer: () => ({}),
      bindFramebuffer(_target: number, fbo: object | null) { shadow = !!fbo; },
      drawElementsInstanced() { if (shadow) casters++; else colors++; },
    }, { get: (target, prop) => Reflect.get(target, prop) ?? (() => undefined) });
    const canvas = { getContext: () => gl, addEventListener() {}, width: 544, height: 306 } as unknown as HTMLCanvasElement;
    const renderer = new Renderer({ canvas, detailed: true, onLost() {}, shadowWork });
    function submit() {
      casters = colors = 0;
      scene.update(1 / 60, false);
      const { shot, draws } = scene.shoot({ width: 1366, height: 768 });
      renderer.render(shot, draws, canvas.width, canvas.height);
      expect(colors).toBeGreaterThan(0);
      return casters;
    }
    const first = submit();
    expect(first).toBeGreaterThan(0);
    scene.lean(.8, -.3);
    expect(submit()).toBe(shadowWork ? 0 : first);
    scene.target = 1.1; // Same focus and light, different caster transforms.
    expect(submit()).toBe(first);
  }
});
