import { normalize, subtract, type Vec3 } from './math.ts';
import { POSITION_STEPS, VERTEX_BYTES, type Mesh, type ModelPack } from './models.ts';
import { bounds, STRIDE, writeInstance } from './packed.ts';
import type { Draw, Shot } from './renderer.ts';
import { material } from './shaders.ts';

interface Level { pack: ModelPack; mesh: Mesh; error: number }
interface Point { x: number; y: number; side: number; cap: number }
type Edge = [Point, Point];

const distance2 = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;

// Unroll the rounded extrusion into cross edges joining its two caps. The
// exporter triangulates each cap differently, with a second vertex at every
// crease. Keep those pairs together to avoid cracks and smoothing the seams.
function perimeter(vertices: ArrayBuffer, indices: number[], { size }: Mesh): Edge[] {
  const view = new DataView(vertices);
  const points = new Map<number, Point>();
  const byIndex: Point[] = [];
  for (let i = 0; i < vertices.byteLength / VERTEX_BYTES; i++) {
    const at = i * VERTEX_BYTES;
    const x = view.getUint16(at, true), y = view.getUint16(at + 2, true), z = view.getUint16(at + 4, true);
    if ((z !== 0 && z !== POSITION_STEPS) || view.getUint8(at + 6) !== material.label) return [];
    const key = x + (POSITION_STEPS + 1) * (y + (POSITION_STEPS + 1) * z);
    const point = points.get(key) ?? { x: x * size.x / POSITION_STEPS, y: y * size.y / POSITION_STEPS, side: -1, cap: -1 };
    if (view.getInt8(at + 10) === 0) point.side = i;
    else point.cap = i;
    points.set(key, point);
    byIndex.push(point);
  }
  if (byIndex.length !== 2 * points.size) return [];
  for (const p of points.values()) if (p.cap < 0 || p.side < 0) return [];

  const next = new Map<number, Edge>();
  const key = (a: Point, b: Point) => a.side * byIndex.length + b.side;
  let start: Edge | undefined;
  const top = (p: Point) => view.getUint16(p.side * VERTEX_BYTES + 4, true) !== 0;
  for (let i = 0; i < indices.length; i += 3) {
    if (byIndex[indices[i]!]!.side !== indices[i]) continue;
    for (let j = 0; j < 3; j++) {
      const a = byIndex[indices[i + j]!]!;
      const b = byIndex[indices[i + (j + 1) % 3]!]!;
      const c = byIndex[indices[i + (j + 2) % 3]!]!;
      if (top(a) !== top(b) || top(a) === top(c)) continue;
      const from: Edge = top(a) ? [c, b] : [a, c];
      const to: Edge = top(a) ? [c, a] : [b, c];
      next.set(key(...from), to);
      start ??= from;
      break;
    }
  }
  if (!start || next.size !== points.size) return [];
  const ring = [start];
  while (next.size) {
    const at = key(...ring[ring.length - 1]!);
    const edge = next.get(at);
    if (!edge) return [];
    ring.push(edge);
    next.delete(at);
  }
  return ring;
}

// Project the strip onto the mean chord and the extrusion axis. With both
// rims monotone along that chord, old and new triangulations cover exactly
// the same domain. Their separation is bounded by the thickness of a slab
// enclosing all their vertices. Subtract the linear tilt between caps first.
// On the caps themselves the cut-off slivers satisfy the same bound.
function stripError(ring: Edge[], from: number, to: number): number {
  if (to === from + 1) return 0;
  const a = ring[from]!, b = ring[to]!;
  const x = b[0].x + b[1].x - a[0].x - a[1].x;
  const y = b[0].y + b[1].y - a[0].y - a[1].y;
  let lo = 0, hi = 0;
  for (const side of [0, 1] as const) {
    const p = a[side], q = b[side];
    if (p === q) return Infinity;
    const offset = .5 * (x * (q.y - p.y) - y * (q.x - p.x));
    let prev = 0;
    for (let i = from; i <= to; i++) {
      const r = ring[i]![side], dx = r.x - p.x, dy = r.y - p.y;
      const u = x * dx + y * dy;
      if (u < prev) return Infinity;
      prev = u;
      const h = x * dy - y * dx - offset;
      lo = Math.min(lo, h);
      hi = Math.max(hi, h);
    }
  }
  return (hi - lo) / Math.hypot(x, y);
}

// Shortest path around each rounded corner. Pin both ends of every straight
// section to preserve the original extrema, normals and baked face gradients.
function simplify(ring: Edge[], indices: number[], limit: number, straight: number): number[] {
  const cost = new Float64Array(ring.length).fill(Infinity);
  const prev = new Uint16Array(ring.length);
  cost[0] = 0;
  let first = 0;
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1]!, [p, q] = ring[i]!;
    if (Math.max(distance2(a, p), distance2(b, q)) >= straight ** 2) {
      prev[i] = i - 1;
      cost[i] = 0;
      first = i;
      continue;
    }
    for (let j = first; j < i; j++) {
      const error = stripError(ring, j, i);
      const score = cost[j]! + 1 + .01 * error ** 2;
      if (error <= limit && score < cost[i]!) {
        cost[i] = score;
        prev[i] = j;
      }
    }
  }
  const map: number[] = [];
  for (let i = ring.length - 1; i > 0; i = prev[i]!) {
    const j = prev[i]!;
    for (const side of [0, 1] as const) {
      const a = ring[j]![side], b = ring[i]![side];
      for (let k = j; k <= i; k++) {
        const p = ring[k]![side];
        const near = distance2(p, a) < distance2(p, b) ? a : b;
        map[p.side] = near.side;
        map[p.cap] = near.cap;
      }
    }
  }
  const result: number[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = map[indices[i]!]!, b = map[indices[i + 1]!]!, c = map[indices[i + 2]!]!;
    if (a !== b && b !== c && c !== a) result.push(a, b, c);
  }
  return result;
}

const cache = new WeakMap<Mesh, Level[]>();

function levelsFor({ mesh, pack }: Draw): Level[] {
  const cached = cache.get(mesh);
  if (cached?.[0]?.pack === pack) return cached;
  const levels: Level[] = [{ mesh, pack, error: 0 }];
  cache.set(mesh, levels);
  const indices = Array.from(pack.indices.subarray(mesh.first, mesh.first + mesh.count));
  const base = Math.min(...indices), end = Math.max(...indices) + 1;
  if (end - base !== 124 || end * VERTEX_BYTES > pack.vertices.byteLength) return levels;
  const vertices = pack.vertices.slice(base * VERTEX_BYTES, end * VERTEX_BYTES);
  const local = indices.map(i => i - base);
  const ring = perimeter(vertices, local, mesh);
  if (!ring.length) return levels;
  const reduced: ModelPack = { vertices, indices: new Uint32Array(), meshes: new Map() };
  const all: number[] = [];
  for (const error of [.15, .2, .425, 1.15]) {
    const subset = simplify(ring, local, error, Math.min(mesh.size.x, mesh.size.y) / 2);
    if (!subset.length || subset.length >= levels[levels.length - 1]!.mesh.count) continue;
    const lod = { ...mesh, name: mesh.name + '@' + levels.length, first: all.length, count: subset.length };
    all.push(...subset);
    reduced.meshes.set(lod.name, lod);
    levels.push({ mesh: lod, pack: reduced, error });
  }
  reduced.indices = Uint32Array.from(all);
  return levels;
}

interface Projection {
  forward: Vec3;
  eye: number;
  near: number;
  far: number;
  camera: number;
  shadow: number;
}

// Upper bound on the largest singular value from the absolute row sums
// of MᵀM. Tight for ordinary rotated, independently scaled scene poses.
function errorScale({ min, size }: Mesh, p: Projection, data: Float32Array, at: number): number {
  const xx = data[at]!, xy = data[at + 1]!, xz = data[at + 2]!;
  const yx = data[at + 4]!, yy = data[at + 5]!, yz = data[at + 6]!;
  const zx = data[at + 8]!, zy = data[at + 9]!, zz = data[at + 10]!;
  const { x, y, z } = p.forward;
  const dx = xx * x + yx * y + zx * z, dy = xy * x + yy * y + zy * z, dz = xz * x + yz * y + zz * z;
  const origin = data[at + 3]! * x + data[at + 7]! * y + data[at + 11]! * z - p.eye
    + dx * min.x + dy * min.y + dz * min.z;
  const nearest = origin + Math.min(0, dx * size.x) + Math.min(0, dy * size.y) + Math.min(0, dz * size.z);
  const furthest = origin + Math.max(0, dx * size.x) + Math.max(0, dy * size.y) + Math.max(0, dz * size.z);
  if (nearest <= p.near || furthest >= p.far) return Infinity;
  const ab = Math.abs(xx * xy + yx * yy + zx * zy);
  const ac = Math.abs(xx * xz + yx * yz + zx * zz);
  const bc = Math.abs(xy * xz + yy * yz + zy * zz);
  const scale = Math.sqrt(Math.max(
    xx * xx + yx * yx + zx * zx + ab + ac,
    xy * xy + yy * yy + zy * zy + ab + bc,
    xz * xz + yz * yz + zz * zz + ac + bc,
  ));
  return scale * Math.max(p.camera / nearest, p.shadow);
}

class Buckets {
  private history = new Uint8Array(0);
  private grouped = new Float32Array(0);
  private readonly row = new Float32Array(STRIDE);
  private readonly counts: Uint32Array;

  constructor(readonly levels: Level[]) { this.counts = new Uint32Array(levels.length); }

  append(result: Draw[], draw: Draw, projection: Projection): void {
    const { instances, packed, mesh } = draw;
    if (packed && instances.length) throw new Error('Ambiguous instance data');
    const start = packed ? bounds(packed) : 0;
    const count = packed?.count ?? instances.length;
    if (this.history.length < count) {
      const next = new Uint8Array(Math.max(count, this.history.length * 2));
      next.set(this.history);
      this.history = next;
    }
    const { history, counts, row, levels } = this;
    const data = packed?.data ?? row;
    counts.fill(0);
    for (let i = 0; i < count; i++) {
      if (!packed) writeInstance(row, 0, instances[i]!);
      const scale = errorScale(mesh, projection, data, packed ? start + i * STRIDE : 0);
      // Require headroom to drop detail. Immediately promote whenever
      // necessary, even if an instance replaced another in this slot.
      let level = levels.length - 1;
      while (level && !(levels[level]!.error * scale <= (level <= history[i]! ? 1 : .88))) level--;
      history[i] = level;
      counts[level] = counts[level]! + 1;
    }
    let offset = 0;
    for (let i = 0; i < levels.length; i++) {
      const n = counts[i]!;
      if (!n) continue;
      const { mesh, pack } = levels[i]!;
      if (n === count) {
        // Uniform-size grids keep the original range with no copies.
        result.push(i ? { ...draw, mesh, pack } : draw);
        return;
      }
      if (this.grouped.length < count * STRIDE) this.grouped = new Float32Array(count * STRIDE);
      result.push({ ...draw, mesh, pack, instances: [], packed: { data: this.grouped, offset, count: n } });
      counts[i] = offset;
      offset += n;
    }
    for (let i = 0; i < count; i++) {
      const level = history[i]!, dst = counts[level]! * STRIDE;
      counts[level] = counts[level]! + 1;
      if (!packed) writeInstance(this.grouped, dst, instances[i]!);
      else for (let j = 0; j < STRIDE; j++) this.grouped[dst + j] = data[start + i * STRIDE + j]!;
    }
  }
}

/** Experimental opaque geometry selection. Use one per scene and consume
 * its result before selecting the next frame. Sizes are in backing pixels.
 * Caps bound geometric displacement, not pixel colors or sample coverage. */
export class ScreenLod {
  private readonly buckets: Buckets[] = [];

  constructor(readonly pixels = .125, readonly texels = .25) {
    if (!(pixels > 0 && texels > 0 && Number.isFinite(pixels + texels))) throw new RangeError('Invalid LOD limits');
  }

  select(shot: Shot, draws: Draw[], width: number, height: number, shadowSize = 2048): Draw[] {
    const result: Draw[] = [];
    const { eye, target, fov, near, far, shift } = shot.camera;
    const forward = normalize(subtract(target, eye));
    // For a visible point with screen slope r, perspective magnification
    // is bounded by focal length * sqrt(1 + |r|²) / minimum box depth.
    // Use the farthest viewport corner, including any lens shift.
    const focal = .5 * height / Math.tan(.5 * fov);
    const camera = Math.hypot(focal, width * (.5 + Math.abs(shift?.x ?? 0)), height * (.5 + Math.abs(shift?.y ?? 0))) / this.pixels;
    const projection = { forward, eye: forward.x * eye.x + forward.y * eye.y + forward.z * eye.z, near, far, camera, shadow: 0 };
    const shadow = shadowSize / (2 * shot.focus.radius * this.texels);
    for (let i = 0; i < draws.length; i++) {
      const draw = draws[i]!;
      if (draw.glass || draw.mesh.name !== 'cartridge_label' || draw.mesh.count !== 360 || !(draw.packed?.count ?? draw.instances.length)) {
        result.push(draw);
        continue;
      }
      const levels = levelsFor(draw);
      if (levels.length === 1) { result.push(draw); continue; }
      if (this.buckets[i]?.levels !== levels) this.buckets[i] = new Buckets(levels);
      projection.shadow = draw.casts === false ? 0 : shadow;
      this.buckets[i]!.append(result, draw, projection);
    }
    this.buckets.length = draws.length;
    return result;
  }
}
