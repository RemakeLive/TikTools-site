import { FrameEncoder } from '../../landing/src/stage/engine/frame.ts';
import { expect, test } from 'bun:test';
import { orthographic, pose, vec } from '../../landing/src/stage/engine/math.ts';
import { OrbitMotion } from '../../landing/src/stage/engine/orbit.ts';
import { InstanceStream, type Draw } from '../../landing/src/stage/engine/renderer.ts';
import { ShadowCache } from '../../landing/src/stage/engine/shadow.ts';

const shape = { pivot: vec(), scale: 1, radius: .5, depth: .2 };

test('orbit feedback uploads compact seeds once and releases feedback state even on interrupted draws', () => {
  const uploads: number[] = [], phases: number[][] = [], draws: number[] = [];
  let bound: unknown, active = false, discard = false, fail = false, deleted = 0;
  const gl = new Proxy({
    getProgramParameter: () => true,
    createShader: () => ({}),
    createBuffer: () => ({}),
    deleteBuffer: () => deleted++,
    bindBufferBase(_t: number, _i: number, output: unknown) { bound = output; },
    bufferData(_t: number, data: Float32Array | number) {
      uploads.push(typeof data === 'number' ? data : data.byteLength);
    },
    uniform2f(_location: unknown, c: number, s: number) { phases.push([c, s]); },
    enable() { discard = true; },
    disable() { discard = false; },
    beginTransformFeedback() { active = true; },
    endTransformFeedback() { active = false; },
    drawArrays(_mode: number, _first: number, count: number) {
      expect(bound).toBe(motion.buffer);
      expect(active && discard).toBe(true);
      if (fail) throw Error('Interrupted');
      draws.push(count);
    },
  }, { get: (target, prop) => Reflect.get(target, prop) ?? (() => undefined) }) as unknown as WebGL2RenderingContext;
  const motion = new OrbitMotion(new Float32Array(8000), shape);
  expect(() => new OrbitMotion(new Float32Array(7), shape)).toThrow();
  motion.compile(gl);
  expect(() => motion.buffer).toThrow();
  for (const i of [0, 1, 1, 55, 111, 1e9, 0]) {
    motion.phase = i * .05;
    motion.update(gl);
    expect([active, discard, bound]).toEqual([false, false, null]);
  }
  expect(uploads).toEqual([32000, 64000]);
  expect(draws).toEqual(Array(6).fill(1000));
  expect(phases).toEqual([0, 1, 55, 111, 1e9, 0].map(i => [Math.cos(i * .05), Math.sin(i * .05)]));
  fail = true;
  motion.phase = .5;
  expect(() => motion.update(gl)).toThrow('Interrupted');
  expect([active, discard, bound]).toEqual([false, false, null]);
  motion.dispose();
  motion.dispose();
  expect(deleted).toBe(2);
  expect(() => motion.update(gl)).toThrow('disposed');
});

test('GPU groups do not consume CPU offsets or reuse stale shadow rows across mixed frames', () => {
  const mesh = { name: 'cube', min: vec(-1, -1, -1), size: vec(2, 2, 2), first: 0, count: 36 };
  const pack = { meshes: new Map(), indices: new Uint32Array(), vertices: new ArrayBuffer(0) };
  const cpu: Draw = { pack, mesh, instances: [{ at: pose(vec(0, 0, -10)) }] };
  const gpu: Draw = { pack, mesh, instances: [], motion: new OrbitMotion(new Float32Array(8), shape) };
  const stream = new InstanceStream(), cache = new ShadowCache(), matrix = orthographic(50, 1, 100);
  const worker = new FrameEncoder(() => { throw Error('Unexpected transfer'); });
  expect(() => worker.submit(1, {} as never, [cpu, gpu], 100, 100, false)).toThrow('GPU motion');
  const draws = [cpu, gpu, { ...gpu, glass: true }, { ...gpu, casts: false }, cpu];
  expect(stream.fill(draws, matrix, matrix)).toBe(32);
  expect(stream.batches.map(b => [b.first, b.count, b.shadowCount])).toEqual([
    [0, 1, 1], [0, 1, 1], [0, 1, 0], [0, 1, 0], [1, 1, 1],
  ]);
  expect(() => stream.fill([{ ...cpu, motion: gpu.motion }], matrix, matrix)).toThrow('CPU');
  stream.fill([cpu], matrix, matrix);
  cache.store(matrix, false, [cpu], stream);
  expect(cache.reuse(matrix, false, [cpu], stream)).toBe(true);
  const receiver = [cpu, { ...gpu, casts: false }];
  stream.fill(receiver, matrix, matrix);
  expect(cache.reuse(matrix, false, receiver, stream)).toBe(true);
  expect(stream.fill([gpu], matrix, matrix)).toBe(0);
  expect(cache.reuse(matrix, false, [gpu], stream)).toBe(false);
  cache.store(matrix, false, [gpu], stream);
  stream.fill([cpu], matrix, matrix);
  expect(cache.reuse(matrix, false, [cpu], stream)).toBe(false);
});
