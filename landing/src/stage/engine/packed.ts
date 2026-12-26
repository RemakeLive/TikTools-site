import type { Matrix, Vec3 } from './math.ts';
import type { Instance } from './renderer.ts';

/** Three affine rows, RGB tint and emissive intensity. Offsets are in instances. */
export const STRIDE = 16;
export interface PackedInstances {
  data: Float32Array;
  count: number;
  offset?: number;
}

export function bounds({ data, offset = 0, count }: PackedInstances): number {
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(count) || count < 0 || offset < 0 ||
      (count + offset) * STRIDE > data.length) throw new RangeError('Invalid instance range');
  return offset * STRIDE;
}

export function writeInstance(dst: Float32Array, o: number, { at: m, tint, glow = 0 }: Instance): void {
  dst[o] = m.xx; dst[o + 1] = m.xy; dst[o + 2] = m.xz; dst[o + 3] = m.x;
  dst[o + 4] = m.yx; dst[o + 5] = m.yy; dst[o + 6] = m.yz; dst[o + 7] = m.y;
  dst[o + 8] = m.zx; dst[o + 9] = m.zy; dst[o + 10] = m.zz; dst[o + 11] = m.z;
  dst[o + 12] = tint?.x ?? 1; dst[o + 13] = tint?.y ?? 1; dst[o + 14] = tint?.z ?? 1; dst[o + 15] = glow;
}

/** Extract once per shot. Only a center behind a plane needs its projected box radius. */
class Frustum {
  private readonly planes = new Float64Array(24);

  update(m: Matrix): void {
    let i = 0;
    for (let axis = 0; axis < 3; axis++) {
      for (let side = -1; side <= 1; side += 2) {
        for (let j = 0; j < 16; j += 4) this.planes[i++] = m[j + 3]! + side * m[j + axis]!;
      }
    }
  }

  intersects(x: number, y: number, z: number, hx: number, hy: number, hz: number, src: Float32Array, o: number): boolean {
    const p = this.planes;
    for (let j = 0; j < 24; j += 4) {
      const a = p[j]!, b = p[j + 1]!, c = p[j + 2]!;
      const distance = a * x + b * y + c * z + p[j + 3]!;
      if (distance >= 0) continue;
      const radius = Math.abs(a * src[o]! + b * src[o + 4]! + c * src[o + 8]!) * hx
        + Math.abs(a * src[o + 1]! + b * src[o + 5]! + c * src[o + 9]!) * hy
        + Math.abs(a * src[o + 2]! + b * src[o + 6]! + c * src[o + 10]!) * hz;
      if (distance < -radius * 1.001 - 1e-3) return false;
    }
    return true;
  }
}

export interface Batch {
  first: number;
  count: number;
  shadowFirst: number;
  shadowCount: number;
}

/** Reuse contiguous runs, including a single bulk copy for a wholly visible group.
 * Keep both projections independent and never reorder transparent primitives. */
export class PackedVisibility {
  private readonly eye = new Frustum();
  private readonly sun = new Frustum();
  private flags = new Uint8Array(0);

  update(camera: Matrix, light: Matrix): void {
    this.eye.update(camera);
    this.sun.update(light);
  }

  compact(input: PackedInstances, min: Vec3, size: Vec3, casts: boolean, dst: Float32Array, out: Batch): number {
    const { data, count } = input;
    const start = bounds(input);
    if (this.flags.length < count) this.flags = new Uint8Array(count);
    const flags = this.flags;
    const hx = size.x / 2, hy = size.y / 2, hz = size.z / 2;
    const cx = min.x + hx, cy = min.y + hy, cz = min.z + hz;
    let same = true;
    for (let i = 0, o = start; i < count; i++, o += STRIDE) {
      const x = data[o]! * cx + data[o + 1]! * cy + data[o + 2]! * cz + data[o + 3]!;
      const y = data[o + 4]! * cx + data[o + 5]! * cy + data[o + 6]! * cz + data[o + 7]!;
      const z = data[o + 8]! * cx + data[o + 9]! * cy + data[o + 10]! * cz + data[o + 11]!;
      const visible = this.eye.intersects(x, y, z, hx, hy, hz, data, o);
      const shadow = casts && this.sun.intersects(x, y, z, hx, hy, hz, data, o);
      flags[i] = Number(visible) + 2 * Number(shadow);
      if (visible !== shadow) same = false;
    }
    let next = this.copy(data, start, count, 1, dst, out.first);
    out.count = next - out.first;
    out.shadowFirst = same ? out.first : next;
    if (casts && !same) next = this.copy(data, start, count, 2, dst, next);
    out.shadowCount = next - out.shadowFirst;
    return next;
  }

  private copy(data: Float32Array, start: number, count: number, mask: number, dst: Float32Array, next: number): number {
    let i = 0;
    while (i < count) {
      if (!(this.flags[i]! & mask)) { i++; continue; }
      const from = i++;
      while (i < count && (this.flags[i]! & mask)) i++;
      const first = start + from * STRIDE;
      const end = start + i * STRIDE;
      if (i - from >= 8) dst.set(data.subarray(first, end), next * STRIDE);
      else for (let j = first, k = next * STRIDE; j < end; j++) dst[k++] = data[j]!;
      next += i - from;
    }
    return next;
  }
}
