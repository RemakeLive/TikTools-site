// Package the landing's original meshes for offline, self-contained Stage
// components. Run from the site root with an output directory outside the tree.
import { gzipSync, gunzipSync } from 'node:zlib';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { decodePack, POSITION_STEPS, VERTEX_BYTES } from '../../landing/src/stage/engine/models.ts';

const target = process.argv[2];
if (!target) throw new Error('Pass a package output directory');
const packed = gunzipSync(await Bun.file('landing/src/stage/models/gifts.bin').arrayBuffer());
const { meshes, vertices, indices } = decodePack(Uint8Array.from(packed).buffer);
const view = new DataView(vertices);
const gifts: Record<string, string> = {};
for (const [name, mesh] of meshes) {
  const triangles = indices.subarray(mesh.first, mesh.first + mesh.count);
  const base = Math.min(...triangles);
  const count = Math.max(...triangles) - base + 1;
  if (count > 65535) throw new Error('Expected 16-bit mesh indices');
  // Two-byte vertex count, then interleaved XYZ, normal, RGB and AO
  // followed by zero-based triangle indices. Keep the original aspect.
  const bytes = Buffer.alloc(2 + count * 10 + triangles.length * 2);
  bytes.writeUInt16LE(count);
  const size = [mesh.size.x, mesh.size.y, mesh.size.z];
  const span = Math.max(...size);
  for (let i = 0; i < count; i++) {
    const src = (base + i) * VERTEX_BYTES;
    const dst = 2 + i * 10;
    for (const [axis, length] of size.entries()) {
      const value = view.getUint16(src + axis * 2, true) / POSITION_STEPS;
      bytes[dst + axis] = Math.round(127.5 + (value - .5) * 255 * length / span);
      bytes[dst + 3 + axis] = view.getUint8(src + 8 + axis);
      bytes[dst + 6 + axis] = view.getUint8(src + 12 + axis);
    }
    bytes[dst + 9] = view.getUint8(src + 7);
  }
  triangles.forEach((index, i) => bytes.writeUInt16LE(index - base, 2 + count * 10 + 2 * i));
  gifts[name] = gzipSync(bytes, { level: 9 }).toString('base64');
}
await mkdir(target, { recursive: true });
await writeFile(join(target, 'gifts.json'), JSON.stringify(gifts));
await writeFile(join(target, 'package.json'), JSON.stringify({
  name: '@tiktools/stage-gifts', version: '1.0.0', private: true, files: ['gifts.json'],
}));
