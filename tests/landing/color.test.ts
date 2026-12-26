import { expect, test } from 'bun:test';
import { FaceFilter } from '../../landing/src/stage/engine/face.ts';
import { still, vec } from '../../landing/src/stage/engine/math.ts';
import { POSITION_STEPS, VERTEX_BYTES } from '../../landing/src/stage/engine/models.ts';
import { writeInstance } from '../../landing/src/stage/engine/packed.ts';
import { projectedFragment } from '../../landing/src/stage/engine/projected.ts';
import type { Draw } from '../../landing/src/stage/engine/renderer.ts';
import { solidFragment } from '../../landing/src/stage/engine/shaders.ts';

const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const seed = {} as WebGLUniformLocation;

function capture() {
  const original = {};
  const buffers = new Map<object, Uint16Array>();
  const calls: { depthOnly: boolean; indices: Uint16Array }[] = [];
  let bound = original, depthOnly = false, offset = false, color = true, uploads = 0;
  const gl = {
    SUBPIXEL_BITS: 1, POLYGON_OFFSET_FILL: 2, TRIANGLES: 4, UNSIGNED_SHORT: 5123,
    getParameter: (key: number) => key === 1 ? 8 : bound,
    createBuffer: () => ({}),
    bindBuffer(_key: number, buffer: object) { bound = buffer; },
    bufferData(_key: number, bytes: number) { buffers.set(bound, new Uint16Array(bytes / 2)); },
    bufferSubData(_key: number, dest: number, src: Uint16Array, start: number, count: number) {
      buffers.get(bound)!.set(src.subarray(start, start + count), dest / 2);
      uploads++;
    },
    enable(key: number) { expect(key).toBe(2); offset = true; },
    disable(key: number) { expect(key).toBe(2); offset = false; },
    uniform1i(key: WebGLUniformLocation, value: number) { expect(key).toBe(seed); depthOnly = !!value; },
    colorMask(...values: boolean[]) { color = values[0]!; expect(values).toEqual(Array(4).fill(color)); },
    drawElementsInstanced(mode: number, count: number, type: number, start: number, instances: number) {
      expect([mode, type, start, instances, color, offset]).toEqual([4, 5123, 0, 1, !depthOnly, depthOnly]);
      calls.push({ depthOnly, indices: buffers.get(bound)!.slice(0, count) });
    },
  };
  return {
    filter: new FaceFilter(gl as unknown as WebGL2RenderingContext), calls,
    get uploads() { return uploads; },
    get restored() { return !offset && color && !depthOnly && bound === original; },
  };
}

const repeat = (values: number[]) => new Uint16Array(Array.from({ length: 2048 }, () => values).flat());
function fixture(): Draw {
  const vertices = new ArrayBuffer(VERTEX_BYTES * 6);
  const points = [[-1, -1, 0], [1, -1, 0], [0, 1, 0], [0, 1, 2], [0, 1, -2], [1, -1, 0]];
  points.forEach((v, i) => new Uint16Array(vertices, i * VERTEX_BYTES, 3).set(v.map(n => (n + 4) * 2048)));
  // Two equal-depth faces, two clip-boundary crossings, one degenerate, one back face.
  const indices = new Uint32Array(repeat([0, 1, 2, 0, 5, 2, 0, 1, 3, 0, 1, 4, 0, 1, 5, 0, 2, 1]));
  const size = POSITION_STEPS / 4096;
  const mesh = { name: 'test', first: 0, count: indices.length, min: vec(-2, -2, -2), size: vec(size, size, size) };
  return { mesh, pack: { indices, vertices, meshes: new Map() }, instances: [{ at: still }] };
}

test('only large unclipped camera faces seed depth and the original ordered draw always follows', () => {
  const state = capture();
  const { filter, calls } = state;
  const draw = fixture();
  const data = new Float32Array(16);
  writeInstance(data, 0, draw.instances[0]!);
  const color = repeat([0, 1, 2, 0, 5, 2, 0, 1, 3, 0, 1, 4, 0, 1, 5]);
  filter.update(identity, identity, 544, 306, 512);
  for (const shadow of [true, false, false]) {
    expect(filter.draw(draw, data, 0, shadow, seed)).toBe(true);
    expect(calls.at(-1)).toEqual({ depthOnly: false, indices: color });
    if (!shadow) expect(calls.at(-2)).toEqual({ depthOnly: true, indices: repeat([0, 1, 2, 0, 5, 2]) });
    expect(state.restored).toBe(true);
  }
  expect(calls).toHaveLength(5);
  expect(state.uploads).toBe(3); // Independent light, camera and seed buffers reused.
  filter.update(identity, identity, 8, 8, 512);
  expect(filter.draw(draw, data, 0, false, seed)).toBe(true);
  expect(calls).toHaveLength(6); // Tiny projection, no stale seed.
  expect(filter.draw({ ...draw, glass: true }, data, 0, false, seed)).toBe(false);
  filter.suspend();
  expect(filter.draw(draw, data, 0, false, seed)).toBe(false);
  expect(state.restored).toBe(true);
});

test('the optional uniform bypasses shading only for a depth draw', () => {
  for (const fragment of [projectedFragment, solidFragment]) for (const plain of [false, true]) {
    const original = fragment(4, plain);
    const enabled = fragment(4, plain, true);
    expect(original).not.toContain('u_depthOnly');
    expect(enabled.replace('\n  uniform bool u_depthOnly;', '')
      .replace('\n    if (u_depthOnly) { o_color = vec4(0.); return; }', '')).toBe(original);
  }
});
