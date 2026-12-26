import { STRIDE as INSTANCE_FLOATS } from './packed.ts';
import { PAGE_BYTES, TrianglePage, pageCapacity, pageVertex } from './page.ts';
import { ResidentRange } from './resident.ts';
import { DepthSeeds, MIN_DOUBLE_AREA, MIN_SEED_INDICES } from './color.ts';
import type { Matrix } from './math.ts';
import { POSITION_STEPS, VERTEX_BYTES, type Mesh, type ModelPack } from './models.ts';
import type { Draw } from './renderer.ts';

// Opt-in software path. Leave the GPU's normal culling alone on small meshes,
// transparent draws and repeated instances. WebGL 2 reserves index 0xffff.
const MIN_INDICES = 3 * 1024;
const STRIDE = VERTEX_BYTES / Uint16Array.BYTES_PER_ELEMENT;
const CLIPPED = 64;

class Submission {
  readonly key = new Float32Array(28);
  width = 0;
  height = 0;
  count = -1;
  buffer?: WebGLBuffer;
  resident?: ResidentRange;
  seeds?: DepthSeeds;

  // Tint and glow do not affect either vertex position. Cache each projection
  // separately so a moving camera can reuse a stationary light's index list.
  changed(matrix: Matrix, data: Float32Array, offset: number, width: number, height: number): boolean {
    const { key } = this;
    let changed = width !== this.width || height !== this.height;
    for (let i = 0; i < 16; i++) {
      changed ||= key[i] !== matrix[i];
      key[i] = matrix[i]!;
    }
    for (let i = 0; i < 12; i++) {
      changed ||= key[i + 16] !== data[offset + i];
      key[i + 16] = data[offset + i]!;
    }
    this.width = width;
    this.height = height;
    return changed;
  }
}

interface Range { first: number; end: number; camera: Submission; light: Submission; page?: TrianglePage }

class Geometry {
  readonly vertices: Uint16Array;
  readonly ranges = new WeakMap<Mesh, Range>();
  readonly xy: Float64Array;
  readonly flags: Uint8Array;
  indices = new Uint16Array(0);

  constructor(readonly pack: ModelPack, public original?: WebGLBuffer) {
    this.vertices = new Uint16Array(pack.vertices);
    const count = pack.vertices.byteLength / VERTEX_BYTES;
    this.xy = new Float64Array(count * 2);
    this.flags = new Uint8Array(count);
  }

  range(mesh: Mesh): Range {
    let range = this.ranges.get(mesh);
    if (!range) {
      let first = Infinity, last = -1;
      for (let i = mesh.first; i < mesh.first + mesh.count; i++) {
        const index = this.pack.indices[i]!;
        first = Math.min(first, index);
        last = Math.max(last, index);
      }
      range = { first, end: last + 1, camera: new Submission(), light: new Submission() };
      this.ranges.set(mesh, range);
      if (mesh.count > this.indices.length) this.indices = new Uint16Array(mesh.count);
    }
    return range;
  }
}

// Combine the same float32 uniforms and instance rows as the vertex shader,
// in double precision. Return an absolute clip-coordinate error budget for
// computing the decode, model and projection products separately in float32.
function combine(out: Float64Array, { min, size }: Mesh, m: Matrix, r: Float32Array, o: number): number {
  const x = Math.fround(min.x), y = Math.fround(min.y), z = Math.fround(min.z);
  const sx = Math.fround(size.x / POSITION_STEPS);
  const sy = Math.fround(size.y / POSITION_STEPS);
  const sz = Math.fround(size.z / POSITION_STEPS);
  const mx = Math.abs(x) + Math.abs(sx) * POSITION_STEPS;
  const my = Math.abs(y) + Math.abs(sy) * POSITION_STEPS;
  const mz = Math.abs(z) + Math.abs(sz) * POSITION_STEPS;
  const bound = (k: number) => Math.abs(r[k]!) * mx + Math.abs(r[k + 1]!) * my
    + Math.abs(r[k + 2]!) * mz + Math.abs(r[k + 3]!);
  const bx = bound(o), by = bound(o + 4), bz = bound(o + 8);
  let scale = 1;
  for (let i = 0; i < 4; i++) {
    const a = m[i]!, b = m[i + 4]!, c = m[i + 8]!, d = m[i + 12]!;
    const px = a * r[o]! + b * r[o + 4]! + c * r[o + 8]!;
    const py = a * r[o + 1]! + b * r[o + 5]! + c * r[o + 9]!;
    const pz = a * r[o + 2]! + b * r[o + 6]! + c * r[o + 10]!;
    out[i] = px * sx;
    out[i + 4] = py * sy;
    out[i + 8] = pz * sz;
    out[i + 12] = px * x + py * y + pz * z + a * r[o + 3]! + b * r[o + 7]! + c * r[o + 11]! + d;
    scale = Math.max(scale, Math.abs(a) * bx + Math.abs(b) * by + Math.abs(c) * bz + Math.abs(d));
  }
  // 2 * 16 operations * 2^-24 unit roundoff, rounded up.
  return scale * 2e-6;
}

function project({ vertices, xy, flags }: Geometry, { first, end }: Range, m: Float64Array,
  width: number, height: number, epsilon: number): number {
  let minW = Infinity;
  const guard = 2 * epsilon;
  for (let i = first, j = first * STRIDE; i < end; i++, j += STRIDE) {
    const a = vertices[j]!, b = vertices[j + 1]!, c = vertices[j + 2]!;
    const w = a * m[3]! + b * m[7]! + c * m[11]! + m[15]!;
    const x = a * m[0]! + b * m[4]! + c * m[8]! + m[12]!;
    const y = a * m[1]! + b * m[5]! + c * m[9]! + m[13]!;
    const z = a * m[2]! + b * m[6]! + c * m[10]! + m[14]!;
    if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) >= w - guard) {
      const limit = w + guard;
      flags[i] = CLIPPED | Number(x < -limit) | (Number(x > limit) << 1)
        | (Number(y < -limit) << 2) | (Number(y > limit) << 3)
        | (Number(z < -limit) << 4) | (Number(z > limit) << 5);
      continue;
    }
    flags[i] = 0;
    minW = Math.min(minW, w);
    const inv = 0.5 / w;
    xy[i * 2] = x * inv * width;
    xy[i * 2 + 1] = y * inv * height;
  }
  // For |x| <= w, perturbing both x and w by epsilon moves the projected
  // coordinate by at most viewport * epsilon / (w - epsilon) pixels.
  return Math.max(width, height) * epsilon / (minW - epsilon);
}

function compact({ xy, flags, pack, indices }: Geometry, mesh: Mesh, error: number,
  job: Submission, sampleCull: boolean, seeds?: DepthSeeds, spans = false): number {
  seeds?.reset();
  const input = pack.indices;
  const edgeError = 2 * error;
  const areaError = 2 * edgeError * edgeError;
  // project() uses the viewport center as the origin. In a single-sample
  // target, shifting by (extent - 1) / 2 places every pixel center at an
  // integer, including on odd-sized targets.
  const dx = (job.width - 1) / 2, dy = (job.height - 1) / 2;
  let count = 0;
  for (let i = mesh.first; i < mesh.first + mesh.count; i += 3) {
    const a = input[i]!, b = input[i + 1]!, c = input[i + 2]!;
    const fa = flags[a]!, fb = flags[b]!, fc = flags[c]!;
    if (fa | fb | fc) {
      // Only reject when all three vertices are safely beyond the same
      // plane. Leave every near-boundary and straddling face to WebGL.
      if (fa & fb & fc & (CLIPPED - 1)) continue;
    } else {
      const x = xy[2 * a]!, y = xy[2 * a + 1]!;
      const u = xy[2 * b]! - x, v = xy[2 * b + 1]! - y;
      const s = xy[2 * c]! - x, t = xy[2 * c + 1]! - y;
      const margin = edgeError * (Math.abs(u) + Math.abs(v) + Math.abs(s) + Math.abs(t)) + areaError;
      const area = u * t - v * s;
      if (area < -margin) continue;
      if (sampleCull) {
        // Include the shader projection bound and one raster subpixel on
        // either side. Keep exact edge ties for WebGL's fill rule.
        const px = x + dx, py = y + dy;
        const left = Math.ceil(px + Math.min(0, u, s) - error), right = Math.floor(px + Math.max(0, u, s) + error);
        if (left > right) continue;
        const bottom = Math.ceil(py + Math.min(0, v, t) - error), top = Math.floor(py + Math.max(0, v, t) + error);
        if (bottom > top) continue;
        // With just one candidate sample P, each CCW edge must include it.
        // For edge AB the determinant is cross(A-P, B-P). Both differences
        // fit in the box spans + error, so the existing area margin covers
        // 2*error*(spanX + spanY) + 6*error² for any of the three edges.
        if (left === right && bottom === top) {
          const rx = left - px, ry = bottom - py;
          if (u * ry - v * rx < -margin || t * rx - s * ry < -margin
            || (s - u) * (ry - v) - (t - v) * (rx - u) < -margin) continue;
        } else if (spans && (right - left + 1) * (top - bottom + 1) <= 24) {
          // The same determinant bound holds for any sample in the box.
          // Stop on the first uncertain sample. Never walk a large box.
          let possible = false;
          for (let j = bottom; j <= top && !possible; j++) {
            const ry = j - py;
            for (let k = left; k <= right; k++) {
              const rx = k - px;
              if (u * ry - v * rx >= -margin && t * rx - s * ry >= -margin
                && (s - u) * (ry - v) - (t - v) * (rx - u) >= -margin) {
                possible = true;
                break;
              }
            }
          }
          if (!possible) continue;
        }
      }
      if (seeds && area >= MIN_DOUBLE_AREA + margin) seeds.add(a, b, c);
    }
    indices[count++] = a;
    indices[count++] = b;
    indices[count++] = c;
  }
  return count;
}

export class FaceFilter {
  private readonly packs = new WeakMap<ModelPack, Geometry>();
  private readonly transform = new Float64Array(16);
  private readonly subpixel: number;
  private camera?: Matrix;
  private light?: Matrix;
  private width = 0;
  private height = 0;
  private shadowSize = 0;

  readonly pages: boolean;

  /** sampleCull requires single-sample color and shadow targets. */
  constructor(private readonly gl: WebGL2RenderingContext, private readonly retain = false, private readonly sampleCull = false,
    private readonly spans = false, pages = false) {
    this.pages = pages && sampleCull && PAGE_BYTES % gl.getParameter(gl.UNIFORM_BUFFER_OFFSET_ALIGNMENT) === 0;
    this.subpixel = 2 ** -(gl.getParameter(gl.SUBPIXEL_BITS) || 4);
  }

  suspend(): void {
    this.camera = this.light = undefined;
  }

  update(camera: Matrix, light: Matrix, width: number, height: number, shadowSize: number): void {
    this.camera = camera;
    this.light = light;
    this.width = width;
    this.height = height;
    this.shadowSize = shadowSize;
  }

  vertex(source: string): string { return this.pages ? pageVertex(source) : source; }
  capacity(used: number): number { return this.pages ? pageCapacity(used) : used; }
  activePage?: TrianglePage;

  repeated({ pack, mesh, glass }: Draw, rows: Float32Array, offset: number, count: number,
    shadow: boolean, restore: WebGLBuffer, location: WebGLUniformLocation | null): boolean {
    const matrix = shadow ? this.light : this.camera;
    if (!this.pages || !location || !matrix || glass || !mesh.count || mesh.count > 3072 || count < 128
      || pack.vertices.byteLength > 65535 * VERTEX_BYTES) return false;
    const { gl } = this;
    let geometry = this.packs.get(pack);
    if (!geometry) this.packs.set(pack, geometry = new Geometry(pack));
    const range = geometry.range(mesh);
    // Shared packs may contain a sparse mesh that indexes unrelated spans.
    if (range.end - range.first > mesh.count * 2) return false;
    const page = range.page ??= new TrianglePage(gl, pack, range.first, range.end, mesh.count);
    const job = new Submission();
    job.width = shadow ? this.shadowSize : this.width;
    job.height = shadow ? this.shadowSize : this.height;
    this.activePage = page;
    try {
      while (count > 0) {
        const first = offset / INSTANCE_FLOATS;
        const slots = page.begin(first, count);
        for (let i = 0; i < slots; i++, offset += INSTANCE_FLOATS) {
          const epsilon = combine(this.transform, mesh, matrix, rows, offset);
          const error = project(geometry, range, this.transform, job.width, job.height, epsilon);
          const n = compact(geometry, mesh, error + this.subpixel, job, true, undefined, this.spans);
          page.append(i, geometry.indices, n);
        }
        page.flush(restore, first, location);
        count -= slots;
      }
    } finally {
      gl.uniform2i(location, 0, 0);
      this.activePage = undefined;
      gl.bindBuffer(gl.ARRAY_BUFFER, restore);
    }
    return true;
  }

  // Repeated hero coins use the same mesh. Process a bounded number of
  // opaque instances in source order, keeping per-instance cache slots.
  split(draw: Draw, count: number): boolean {
    return !!(this.camera && this.sampleCull && this.spans && !draw.glass &&
      count > 1 && count <= 12 && draw.mesh.count >= MIN_INDICES);
  }

  private readonly extra = new WeakMap<Submission, Submission[]>();

  /** Called only for a singleton after binding its VAO and instance rows.
   * Offset is in floats. False means the caller must issue the original draw. */
  draw({ pack, mesh, glass }: Draw, rows: Float32Array, offset: number, shadow: boolean, depthOnly?: WebGLUniformLocation | null, slot = 0): boolean {
    const matrix = shadow ? this.light : this.camera;
    if (!matrix || glass || mesh.count < (this.spans ? 3 * 120 : MIN_INDICES) || pack.vertices.byteLength > 65535 * VERTEX_BYTES) return false;
    const { gl } = this;
    let geometry = this.packs.get(pack);
    if (!geometry?.original) {
      // A prior tiled draw doesn't need or bind the original pack's EBO.
      const original: WebGLBuffer | null = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
      if (!original) return false;
      if (!geometry) this.packs.set(pack, geometry = new Geometry(pack));
      geometry.original = original;
    }
    const range = geometry.range(mesh);
    let job = shadow ? range.light : range.camera;
    if (slot) {
      let slots = this.extra.get(job);
      if (!slots) this.extra.set(job, slots = []);
      job = slots[slot - 1] ??= new Submission();
    }
    const width = shadow ? this.shadowSize : this.width;
    const height = shadow ? this.shadowSize : this.height;
    const seed = !shadow && mesh.count >= MIN_SEED_INDICES && depthOnly;
    const changed = job.changed(matrix, rows, offset, width, height) || (seed && !job.seeds);
    if (changed) {
      const epsilon = combine(this.transform, mesh, matrix, rows, offset);
      const error = project(geometry, range, this.transform, width, height, epsilon);
      if (seed) job.seeds ??= new DepthSeeds(mesh.count);
      job.count = compact(geometry, mesh, error + this.subpixel, job, this.sampleCull, job.seeds, this.spans);
    }
    if (seed) job.seeds?.draw(gl, geometry.original, seed);
    if (job.count < 0 || job.count === mesh.count) return false;
    if (!job.count) return true;
    const allocate = !job.buffer;
    job.buffer ??= gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, job.buffer);
    try {
      if (allocate) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.count * 2, gl.DYNAMIC_DRAW);
      if (changed) {
        if (this.retain) (job.resident ??= new ResidentRange()).update(gl, gl.ELEMENT_ARRAY_BUFFER, geometry.indices, job.count, allocate);
        else gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, geometry.indices, 0, job.count);
      }
      gl.drawElementsInstanced(gl.TRIANGLES, job.count, gl.UNSIGNED_SHORT, 0, 1);
    } finally {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, geometry.original);
    }
    return true;
  }
}
