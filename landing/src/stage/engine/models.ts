import { vec, type Vec3 } from './math.ts';

export interface Mesh {
  name: string;
  first: number;
  count: number;
  min: Vec3;
  size: Vec3;
}

export interface ModelPack {
  meshes: Map<string, Mesh>;
  vertices: ArrayBuffer;
  indices: Uint16Array<ArrayBuffer> | Uint32Array<ArrayBuffer>;
}

interface Entry {
  name: string;
  vertices: number;
  indices: number;
  bytes: number;
  min: [number, number, number];
  size: [number, number, number];
  parts: Array<[count: number, color: string, material: number]>;
}

/** Position 3×u16, material u8, occlusion u8, normal 3×i8, padding, color 3×u8, padding. */
export const VERTEX_BYTES = 16;
export const POSITION_STEPS = 16383;

const unzigzag = (n: number): number => (n >>> 1) ^ -(n & 1);

// Octahedral normals repeat across the model packs; decode each 8-bit
// coordinate pair at most once without changing its original rounding.
const normalCache = new Int8Array(256 * 256 * 3);
const normalKnown = new Uint8Array(256 * 256);
function unpackNormal(u: number, v: number): number {
  const key = u * 256 + v;
  const offset = key * 3;
  if (normalKnown[key]) return offset;
  let x = u / 127.5 - 1;
  let y = v / 127.5 - 1;
  const z = 1 - Math.abs(x) - Math.abs(y);
  if (z < 0) [x, y] = [(1 - Math.abs(y)) * Math.sign(x || 1), (1 - Math.abs(x)) * Math.sign(y || 1)];
  const scale = 127 / Math.hypot(x, y, z);
  normalCache[offset] = x * scale;
  normalCache[offset + 1] = y * scale;
  normalCache[offset + 2] = z * scale;
  normalKnown[key] = 1;
  return offset;
}

export function decodePack(buffer: ArrayBuffer): ModelPack {
  const bytes = new Uint8Array(buffer);
  const headerLength = new DataView(buffer).getUint32(0, true);
  const entries: Entry[] = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + headerLength)));
  const vertexTotal = entries.reduce((sum, entry) => sum + entry.vertices, 0);
  // WebGL 2 reserves 0xffff for primitive restart. Count the entire pack,
  // since every mesh shares one buffer and uses absolute vertex indices.
  const Index = vertexTotal <= 0xffff ? Uint16Array : Uint32Array;
  const indices = new Index(entries.reduce((sum, entry) => sum + entry.indices, 0));
  const vertices = new ArrayBuffer(vertexTotal * VERTEX_BYTES);
  const out = new DataView(vertices);
  const meshes = new Map<string, Mesh>();
  let cursor = 4 + headerLength;
  let first = 0;
  let base = 0;
  for (const entry of entries) {
    let high = 0;
    for (let i = 0; i < entry.indices; i++) {
      let code = 0;
      let shift = 0;
      let byte: number;
      do {
        byte = bytes[cursor++]!;
        code |= (byte & 127) << shift;
        shift += 7;
      } while (byte > 127);
      indices[first + i] = base + high - code;
      if (code === 0) high++;
    }
    const n = entry.vertices;
    const plane = (k: number): Uint8Array => bytes.subarray(cursor + k * n, cursor + (k + 1) * n);
    const [xl, xh, yl, yh, zl, zh] = [plane(0), plane(1), plane(2), plane(3), plane(4), plane(5)] as const;
    const [nu, nv, shade] = [plane(6), plane(7), plane(8)] as const;
    let [x, y, z, u, v, occlusion] = [0, 0, 0, 0, 0, 0];
    let i = 0;
    for (const [count, color, material] of entry.parts) {
      const rgb = parseInt(color.slice(1), 16);
      for (const end = i + count; i < end; i++) {
        x += unzigzag(xl[i]! | (xh[i]! << 8));
        y += unzigzag(yl[i]! | (yh[i]! << 8));
        z += unzigzag(zl[i]! | (zh[i]! << 8));
        u = (u + nu[i]!) & 255;
        v = (v + nv[i]!) & 255;
        occlusion = (occlusion + shade[i]!) & 255;
        const normal = unpackNormal(u, v);
        const at = (base + i) * VERTEX_BYTES;
        out.setUint16(at, x, true);
        out.setUint16(at + 2, y, true);
        out.setUint16(at + 4, z, true);
        out.setUint8(at + 6, material);
        out.setUint8(at + 7, occlusion);
        out.setInt8(at + 8, normalCache[normal]!);
        out.setInt8(at + 9, normalCache[normal + 1]!);
        out.setInt8(at + 10, normalCache[normal + 2]!);
        out.setUint8(at + 12, rgb >> 16);
        out.setUint8(at + 13, (rgb >> 8) & 255);
        out.setUint8(at + 14, rgb & 255);
      }
    }
    meshes.set(entry.name, { name: entry.name, first, count: entry.indices, min: vec(...entry.min), size: vec(...entry.size) });
    cursor += n * 9;
    first += entry.indices;
    base += n;
  }
  return { meshes, vertices, indices };
}

export async function loadPackOnMain(url: string): Promise<ModelPack> {
  const response = await fetch(url, { priority: 'low' });
  if (!response.ok || !response.body) throw new Error(`${url}: ${response.status}`);
  const unpacked = response.body.pipeThrough(new DecompressionStream('gzip'));
  return decodePack(await new Response(unpacked).arrayBuffer());
}
