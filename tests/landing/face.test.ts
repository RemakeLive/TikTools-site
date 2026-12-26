import { expect, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { FaceFilter } from '../../landing/src/stage/engine/face.ts';
import { euler, orthographic, pose, product, still, through, vec, view, type Matrix } from '../../landing/src/stage/engine/math.ts';
import { decodePack, POSITION_STEPS, VERTEX_BYTES } from '../../landing/src/stage/engine/models.ts';
import { writeInstance } from '../../landing/src/stage/engine/packed.ts';
import type { Draw } from '../../landing/src/stage/engine/renderer.ts';

const identity = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

function capture(subpixelBits = 4, sampleCull = false, spans = false) {
  const original = {};
  const copies = new Map<object, Uint16Array>();
  let bound = original;
  let uploads = 0;
  const calls: Uint16Array[] = [];
  const gl = {
    SUBPIXEL_BITS: 1, ELEMENT_ARRAY_BUFFER_BINDING: 2, TRIANGLES: 4, UNSIGNED_SHORT: 5123,
    getParameter: (name: number) => name === 1 ? subpixelBits : bound,
    createBuffer: () => ({}),
    bindBuffer(_target: number, buffer: object) { bound = buffer; },
    bufferData(_target: number, bytes: number) { copies.set(bound, new Uint16Array(bytes / 2)); },
    bufferSubData(_target: number, dest: number, src: Uint16Array, start: number, count: number) {
      copies.get(bound)!.set(src.subarray(start, start + count), dest / 2);
      uploads++;
    },
    drawElementsInstanced(mode: number, count: number, type: number, offset: number, instances: number) {
      expect([mode, type, offset, instances]).toEqual([4, 5123, 0, 1]);
      calls.push(copies.get(bound)!.slice(0, count));
    },
  };
  return {
    filter: new FaceFilter(gl as unknown as WebGL2RenderingContext, undefined, sampleCull, spans), calls,
    get uploads() { return uploads; },
    get restored() { return bound === original; },
  };
}

const repeat = (values: number[]) => Array.from({ length: 180 }, () => values).flat();
function fixture(): Draw {
  const step = 1 / 4096;
  const points = [
    [-0.5, -0.5, 0], [0.5, -0.5, 0], [0, 0.5, 0],
    [-1.75, 0, 0], [-1.25, 0, 0], [-1.5, 0.5, 0],
    [0, 0.5, -1.5], [0, 0, 0], [0, step, 0], [step, 0, 0], [0, 0.5, 1],
  ];
  const vertices = new ArrayBuffer(points.length * VERTEX_BYTES);
  points.forEach((p, i) => new Uint16Array(vertices, i * VERTEX_BYTES, 3).set(p.map(n => (n + 2) / step)));
  const indices = new Uint32Array([2, 1, 0, ...repeat([
    0, 1, 2, // CCW
    0, 2, 1, // CW
    3, 4, 5, // wholly outside one plane
    0, 6, 1, // near-plane crossing
    7, 8, 9, // subpixel
    0, 10, 1, // touches the far plane
  ])]);
  const extent = step * POSITION_STEPS;
  const mesh = {
    name: 'fixture', first: 3, count: indices.length - 3,
    min: vec(-2, -2, -2), size: vec(extent, extent, extent),
  };
  return { mesh, pack: { meshes: new Map(), vertices, indices }, instances: [{ at: still }] };
}

test('keeps clipped and tiny faces in order, caches separate camera and light lists, restores the VAO', () => {
  const state = capture();
  const { filter, calls } = state;
  const draw = fixture();
  const rows = new Float32Array(32);
  writeInstance(rows, 16, draw.instances[0]!);
  const reflected = identity.slice();
  reflected[0] = -1;
  filter.update(identity, reflected, 544, 306, 512);
  const normal = new Uint16Array(repeat([0, 1, 2, 0, 6, 1, 7, 8, 9, 0, 10, 1]));
  const mirror = new Uint16Array(repeat([0, 2, 1, 0, 6, 1, 7, 8, 9, 0, 10, 1]));
  for (const shadow of [false, true, false, true]) {
    expect(filter.draw(draw, rows, 16, shadow)).toBe(true);
    expect(calls.at(-1)).toEqual(shadow ? mirror : normal);
    expect(state.restored).toBe(true);
    rows[31] = 0.5; // Emissive changes do not move vertices.
  }
  expect(state.uploads).toBe(2);
  rows[16] = -1;
  expect(filter.draw(draw, rows, 16, false)).toBe(true);
  expect(calls.at(-1)).toEqual(mirror);
  expect(state.uploads).toBe(3);
  rows[19] = 10;
  expect(filter.draw(draw, rows, 16, false)).toBe(true);
  expect(calls).toHaveLength(5); // No command for a fully rejected batch.
  expect(state.restored).toBe(true);
});

test('falls back for small, transparent and 32-bit packs without rebinding', () => {
  const state = capture();
  const draw = fixture();
  const rows = new Float32Array(16);
  writeInstance(rows, 0, draw.instances[0]!);
  state.filter.update(identity, identity, 300, 300, 512);
  expect(state.filter.draw({ ...draw, glass: true }, rows, 0, false)).toBe(false);
  expect(state.filter.draw({ ...draw, mesh: { ...draw.mesh, count: 3 } }, rows, 0, false)).toBe(false);
  const large = { ...draw.pack, vertices: new ArrayBuffer(65536 * VERTEX_BYTES) };
  expect(state.filter.draw({ ...draw, pack: large }, rows, 0, false)).toBe(false);
  expect(state.calls).toHaveLength(0);
  expect(state.restored).toBe(true);
});

// Independent float32 emulation of the two shader dot products. Check every
// rejected Machine face at both unrounded and 8-bit fixed-point coordinates.
function reference({ mesh, pack }: Draw, rows: Float32Array, projection: Matrix, width: number, height: number) {
  const f = Math.fround;
  const { min, size } = mesh;
  const points = new Uint16Array(pack.vertices);
  const decode = (n: number, scale: number, bias: number) => f(f(n * f(scale / POSITION_STEPS)) + f(bias));
  const dot = (x: number, y: number, z: number, m: Float32Array, i: number, step: number) =>
    f(f(f(f(m[i]! * x) + f(m[i + step]! * y)) + f(m[i + 2 * step]! * z)) + m[i + 3 * step]!);
  return Array.from({ length: pack.vertices.byteLength / VERTEX_BYTES }, (_, i) => {
    const j = i * VERTEX_BYTES / 2;
    const a = decode(points[j]!, size.x, min.x);
    const b = decode(points[j + 1]!, size.y, min.y);
    const c = decode(points[j + 2]!, size.z, min.z);
    const x = dot(a, b, c, rows, 0, 1), y = dot(a, b, c, rows, 4, 1), z = dot(a, b, c, rows, 8, 1);
    const clip = (k: number) => dot(x, y, z, projection, k, 4);
    const X = clip(0), Y = clip(1), Z = clip(2), W = clip(3);
    const planes = Number(X < -W) + 2 * Number(X > W) + 4 * Number(Y < -W)
      + 8 * Number(Y > W) + 16 * Number(Z < -W) + 32 * Number(Z > W);
    return { x: X * width / (2 * W), y: Y * height / (2 * W), planes };
  });
}

test('real Machine frame omits only clipped-away or clockwise faces under both projections', async () => {
  const file = Bun.file(new URL('../../landing/src/stage/models/machine.bin', import.meta.url));
  const pack = decodePack(new Uint8Array(gunzipSync(await file.arrayBuffer())).buffer);
  const mesh = pack.meshes.get('frame')!;
  const at = pose(vec(5, 4, 7), euler(0.07, 0.17, -0.05), vec(0.97, 1.12, 1.06));
  const draw = { pack, mesh, instances: [{ at }] };
  const rows = new Float32Array(16);
  writeInstance(rows, 0, draw.instances[0]!);
  const target = vec(24, 88, 46);
  const eye = through({ eye: vec(-96, 120, 416), target, fov: 0.42, near: 120, far: 1200 }, 544 / 306);
  const sun = product(orthographic(210, 1, 840), view(vec(-230, 358, 266), target));
  const state = capture(8);
  state.filter.update(eye, sun, 544, 306, 512);
  for (const shadow of [false, true]) {
    expect(state.filter.draw(draw, rows, 0, shadow)).toBe(true);
    const submitted = state.calls.at(-1)!;
    const p = reference(draw, rows, shadow ? sun : eye, shadow ? 512 : 544, shadow ? 512 : 306);
    const visible = (x: number) => x;
    const snapped = (x: number) => Math.round(x * 256);
    const coords = [visible, snapped];
    const invalid: number[] = [];
    let kept = 0;
    for (let i = mesh.first; i < mesh.first + mesh.count; i += 3) {
      const a = pack.indices[i]!, b = pack.indices[i + 1]!, c = pack.indices[i + 2]!;
      if (a === submitted[kept] && b === submitted[kept + 1] && c === submitted[kept + 2]) {
        kept += 3;
        continue;
      }
      const A = p[a]!, B = p[b]!, C = p[c]!;
      if (A.planes & B.planes & C.planes) continue;
      if (A.planes | B.planes | C.planes) invalid.push(i);
      for (const coord of coords) {
        const area = (coord(B.x) - coord(A.x)) * (coord(C.y) - coord(A.y))
          - (coord(B.y) - coord(A.y)) * (coord(C.x) - coord(A.x));
        if (!(area < 0)) invalid.push(i);
      }
    }
    expect(invalid).toEqual([]);
    expect(kept).toBe(submitted.length);
    expect(kept).toBeLessThan(mesh.count * 0.75);
  }
});

test('single-sample culling preserves exact pixel-center ties and every clipped face', () => {
  const state = capture(8, true);
  const draw = fixture();
  const rows = new Float32Array(16);
  writeInstance(rows, 0, draw.instances[0]!);
  for (const [width, height] of [[299, 323], [298, 323], [299, 322], [298, 322]] as const) {
    state.filter.update(identity, identity, width, height, 512);
    expect(state.filter.draw(draw, rows, 0, false)).toBe(true);
    // Only the odd-by-odd target has a sample at the shared vertex (0,0).
    const tiny = width % 2 && height % 2 ? [7, 8, 9] : [];
    expect(state.calls.at(-1)).toEqual(new Uint16Array(repeat([0, 1, 2, 0, 6, 1, ...tiny, 0, 10, 1])));
  }
});

// Independent coverage check in window coordinates. Count edge ties as
// covered. Snap the float32 reference vertices before testing sample points.
function covers(points: ReturnType<typeof reference>, a: number, b: number, c: number,
  width: number, height: number, snap: number) {
  const projectPoint = (i: number) => {
    const p = points[i]!;
    const round = (x: number) => snap ? Math.round(x * snap) / snap : x;
    return { x: round(p.x + width / 2), y: round(p.y + height / 2) };
  };
  const A = projectPoint(a), B = projectPoint(b), C = projectPoint(c);
  const edge = (p: typeof A, q: typeof A, x: number, y: number) =>
    (q.x - p.x) * (y - p.y) - (q.y - p.y) * (x - p.x);
  if (edge(A, B, C.x, C.y) <= 0) return false;
  for (let x = Math.floor(Math.min(A.x, B.x, C.x)) + .5; x <= Math.max(A.x, B.x, C.x); x++) {
    for (let y = Math.floor(Math.min(A.y, B.y, C.y)) + .5; y <= Math.max(A.y, B.y, C.y); y++) {
      if (edge(A, B, x, y) >= 0 && edge(B, C, x, y) >= 0 && edge(C, A, x, y) >= 0) return true;
    }
  }
  return false;
}

test('additional Machine rejections cannot touch any camera or shadow pixel center', async () => {
  const file = Bun.file(new URL('../../landing/src/stage/models/machine.bin', import.meta.url));
  const pack = decodePack(new Uint8Array(gunzipSync(await file.arrayBuffer())).buffer);
  const mesh = pack.meshes.get('frame')!;
  const draw = { pack, mesh, instances: [{ at: still }] };
  const rows = new Float32Array(16);
  writeInstance(rows, 0, draw.instances[0]!);
  const target = vec(24, 88, 46);
  const sun = product(orthographic(210, 1, 840), view(vec(-230, 358, 266), target));
  for (const [width, height, bits, shadow] of [[544, 306, 8, false], [299, 323, 4, false],
    [298, 323, 8, false], [512, 512, 8, true]] as const) {
    const eye = through({ eye: vec(-96, 120, 416), target, fov: .42, near: 120, far: 1200 }, width / height);
    const submit = (sampleCull: boolean, spans = false) => {
      const state = capture(bits, sampleCull, spans);
      state.filter.update(eye, sun, width, height, 512);
      expect(state.filter.draw(draw, rows, 0, shadow)).toBe(true);
      return state.calls.at(-1)!;
    };
    const original = submit(false), filtered = submit(true, true);
    expect(filtered.length).toBeLessThanOrEqual(submit(true).length);
    const points = reference(draw, rows, shadow ? sun : eye, width, height);
    const invalid: number[] = [];
    let kept = 0;
    for (let i = 0; i < original.length; i += 3) {
      const a = original[i]!, b = original[i + 1]!, c = original[i + 2]!;
      if (a === filtered[kept] && b === filtered[kept + 1] && c === filtered[kept + 2]) {
        kept += 3;
        continue;
      }
      if (points[a]!.planes | points[b]!.planes | points[c]!.planes) invalid.push(i);
      for (const snap of [0, 2 ** bits]) if (covers(points, a, b, c, width, height, snap)) invalid.push(i);
    }
    expect(invalid).toEqual([]);
    expect(kept).toBe(filtered.length);
    expect(kept).toBeLessThan(original.length);
  }
});
