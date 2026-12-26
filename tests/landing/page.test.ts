import { expect, test } from 'bun:test';
import { FaceFilter } from '../../landing/src/stage/engine/face.ts';
import { pose, vec } from '../../landing/src/stage/engine/math.ts';
import { POSITION_STEPS, VERTEX_BYTES } from '../../landing/src/stage/engine/models.ts';
import { STRIDE, writeInstance } from '../../landing/src/stage/engine/packed.ts';
import { PAGE_BYTES, pageCapacity } from '../../landing/src/stage/engine/page.ts';
import { depthVertex, solidVertex } from '../../landing/src/stage/engine/shaders.ts';

const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
const location = {} as WebGLUniformLocation;
const buffer = {} as WebGLBuffer;

function fixture(alignment = 256) {
  const windows: number[] = [], uploads: Uint16Array[] = [], counts: number[] = [];
  let current = 0, width = 0, stride = 0, immutable = 0;
  const gl = {
    SUBPIXEL_BITS: 1, UNIFORM_BUFFER_OFFSET_ALIGNMENT: 2, ELEMENT_ARRAY_BUFFER_BINDING: 3,
    UNIFORM_BUFFER: 4, ARRAY_BUFFER: 5, ELEMENT_ARRAY_BUFFER: 6,
    getParameter(key: number) { return key === 1 ? 8 : key === 2 ? alignment : buffer; },
    createVertexArray: () => ({}), createBuffer: () => ({}),
    bindVertexArray() {}, bindBuffer() {}, vertexAttribPointer() {}, enableVertexAttribArray() {},
    bufferData(target: number, data: Uint8Array | number) {
      if (target === 5) {
        expect(data).toBeInstanceOf(Uint8Array);
        immutable++;
      }
    },
    bindBufferRange(target: number, point: number, buf: WebGLBuffer, offset: number, size: number) {
      expect([target, point, buf, size]).toEqual([4, 0, buffer, 16384]);
      expect(offset % alignment).toBe(0);
      windows.push(offset);
    },
    uniform2i(key: WebGLUniformLocation, x: number, y: number) {
      expect(key).toBe(location);
      width = x;
      current = y;
    },
    bufferSubData(target: number, dest: number, src: Uint16Array, first: number, n: number) {
      expect([target, dest, first]).toEqual([6, 0, 0]);
      uploads.push(src.slice(0, n));
    },
    drawElements(_mode: number, n: number) {
      const page = filter.activePage!;
      stride = page.width;
      expect([width, current]).toEqual([stride, page.start]);
      expect(page.start + page.slots).toBeLessThanOrEqual(256);
      expect(n).toBe(uploads.at(-1)!.length);
      counts.push(page.instances);
    },
  } as unknown as WebGL2RenderingContext;
  const filter = new FaceFilter(gl, true, true, true, true);
  return { filter, windows, uploads, counts,
    get state() { return { immutable, stride, width, current, active: !!filter.activePage }; } };
}

test('only opted-in software uses the padded block and page shader', () => {
  expect(PAGE_BYTES).toBe(16384);
  expect([0, 16, 4096, 4112].map(pageCapacity)).toEqual([4096, 4096, 4096, 8192]);
  const regular = fixture(32768).filter;
  expect(regular.pages).toBe(false);
  expect(regular.capacity(16)).toBe(16);
  const { filter } = fixture();
  for (const source of [solidVertex, depthVertex]) {
    expect(regular.vertex(source)).toBe(source);
    const shader = filter.vertex(source);
    expect(shader).toContain('gl_VertexID / u_page.x');
    expect(shader).toContain(source.slice(source.indexOf('vec4 local')));
  }
});

test('repeated groups share one immutable tile and aligned CPU rows across projections and skipped slots', () => {
  const state = fixture();
  const { filter, uploads, windows, counts } = state;
  const vertices = new ArrayBuffer(VERTEX_BYTES * 16);
  new Uint16Array(vertices, 14 * VERTEX_BYTES, 3)[0] = POSITION_STEPS;
  new Uint16Array(vertices, 15 * VERTEX_BYTES, 3)[1] = POSITION_STEPS;
  const mesh = { name: 'tri', first: 0, count: 3, min: vec(-.5, -.5, 0), size: vec(1, 1, 0) };
  const pack = { vertices, indices: new Uint32Array([13, 14, 15]), meshes: new Map() };
  const draw = { pack, mesh, instances: [] };
  const first = 253, count = 520;
  const rows = new Float32Array((first + count) * STRIDE);
  for (let i = 0; i < count; i++) {
    const outside = i === 1 || i >= 259 && i < 515;
    writeInstance(rows, (first + i) * STRIDE, { at: pose(vec(outside ? 12 : 0)) });
  }
  filter.update(identity, identity, 544, 306, 512);
  const emit = (shadow: boolean) => filter.repeated(draw, rows, first * STRIDE, count, shadow, buffer, location);
  expect(emit(true)).toBe(true);
  expect(emit(false)).toBe(true);
  expect(windows).toEqual([0, 16384, 49152, 0, 16384, 49152]);
  expect(counts).toEqual([2, 256, 5, 2, 256, 5]);
  expect(uploads[0]).toEqual(new Uint16Array([0, 1, 2, 6, 7, 8]));
  expect(uploads[1]!.at(-1)).toBe(3 * 256 - 1);
  expect(uploads[2]!.at(-1)).toBe(14);
  expect(state.state).toEqual({ immutable: 1, stride: 3, width: 0, current: 0, active: false });
  filter.suspend();
  expect(emit(false)).toBe(false);
  expect(uploads.length).toBe(6);
});
