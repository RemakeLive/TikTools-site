// Run with Bun. The full-detail prefix of the committed pack is the source.
// Regenerating the motion trailer never simplifies a previously simplified mesh.
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'meshoptimizer';
import { decodePack, POSITION_STEPS, VERTEX_BYTES } from '../landing/src/stage/engine/models.ts';

// The gear window is a shallow spherical shell. Keep separate rim normals
// and reverse the winding on the inner face. At a projected radius of 110 px
// the 40-sided circumference deviates from a circle by at most 0.34 px.
function windowPane(mesh) {
  const segments = 40, bands = 3;
  const radius = mesh.size.x / 2;
  const depth = 6, thickness = mesh.size.z - depth;
  const sphere = (radius ** 2 + depth ** 2) / (2 * depth);
  const vertices = Buffer.alloc((2 + (2 * bands + 2) * segments) * VERTEX_BYTES);
  const indices = [];
  let count = 0;
  function vertex(x, y, z, nx, ny, nz) {
    const at = count++ * VERTEX_BYTES;
    const step = (value, size) => Math.round(POSITION_STEPS * Math.max(0, Math.min(1, value / size)));
    vertices.writeUInt16LE(step(x + radius, mesh.size.x), at);
    vertices.writeUInt16LE(step(y + radius, mesh.size.x), at + 2);
    vertices.writeUInt16LE(step(z, mesh.size.z), at + 4);
    vertices.set([5, 252, Math.round(127 * nx), Math.round(127 * ny), Math.round(127 * nz), 0, 255, 241, 220, 0], at + 6);
  }
  for (const sign of [1, -1]) {
    const center = count;
    const top = depth + (sign > 0 ? thickness : 0);
    const face = (a, b, c) => sign > 0 ? indices.push(a, b, c) : indices.push(a, c, b);
    vertex(0, 0, top, 0, 0, sign);
    for (let ring = 1; ring <= bands; ring++) {
      const first = count;
      const r = radius * ring / bands;
      const h = Math.sqrt(sphere ** 2 - r ** 2);
      for (let i = 0; i < segments; i++) {
        const angle = i * Math.PI * 2 / segments;
        const x = r * Math.cos(angle), y = r * Math.sin(angle);
        vertex(x, y, top + h - sphere, sign * x / sphere, sign * y / sphere, sign * h / sphere);
        const a = first + i, b = first + (i + 1) % segments;
        if (ring === 1) face(center, a, b);
        else {
          face(a - segments, a, b);
          face(a - segments, b, b - segments);
        }
      }
    }
  }
  const rim = count;
  for (let i = 0; i < segments; i++) {
    const angle = i * Math.PI * 2 / segments;
    const x = Math.cos(angle), y = Math.sin(angle);
    for (const z of [0, thickness]) vertex(radius * x, radius * y, z, x, y, 0);
    const a = rim + 2 * i, b = rim + 2 * ((i + 1) % segments);
    indices.push(a, b, b + 1, a, b + 1, a + 1);
  }
  return { vertices, indices };
}

function simplify(pack, mesh, base, n) {
  const data = new DataView(pack.vertices);
  const positions = new Float32Array(3 * n), attributes = new Float32Array(8 * n);
  const sizes = [mesh.size.x, mesh.size.y, mesh.size.z];
  for (let j = 0; j < n; j++) {
    const at = (base + j) * VERTEX_BYTES;
    for (let k = 0; k < 3; k++) {
      positions[3 * j + k] = data.getUint16(at + 2 * k, true) * sizes[k] / POSITION_STEPS;
      attributes[8 * j + k] = data.getInt8(at + 8 + k) / 127;
      attributes[8 * j + 4 + k] = data.getUint8(at + 12 + k) / 255;
    }
    attributes[8 * j + 3] = data.getUint8(at + 7) / 252;
    attributes[8 * j + 7] = data.getUint8(at + 6);
  }
  const source = Uint32Array.from(pack.indices.subarray(mesh.first, mesh.first + mesh.count), i => i - base);
  const large = ['frame', 'horn', 'tv'].includes(mesh.name);
  // Each petal has its own small bounds and uniform tint. Simplify it
  // independently so the hinge and the original open edges stay intact.
  const petal = mesh.name.startsWith('petal_');
  const ratio = petal ? .36 : large ? .30 : .50;
  const [indices] = MeshoptSimplifier.simplifyWithAttributes(source, positions, 3, attributes, 8,
    [.05, .05, .05, .08, 1, 1, 1, 1], null, 3 * Math.floor(source.length * ratio / 3),
    petal ? .012 : large ? .0025 : .005, ['LockBorder']);
  return { indices };
}

const path = new URL('../landing/src/stage/models/machine.bin', import.meta.url);
const input = gunzipSync(readFileSync(path));
const offset = 4 + input.readUInt32LE();
const entries = JSON.parse(input.toString('utf8', 4, offset));
const pack = decodePack(Uint8Array.from(input).buffer);
await MeshoptSimplifier.ready;
let cursor = offset, base = 0, triangles = 0;
const chunks = [];
for (const entry of entries) {
  delete entry.motion;
  delete entry.motionVertices;
  const mesh = pack.meshes.get(entry.name);
  const { vertices, indices } = mesh.name === 'glass' ? windowPane(mesh) : simplify(pack, mesh, base, entry.vertices);
  if (indices.length && indices.length < entry.indices) {
    entry.motion = indices.length;
    if (vertices) {
      entry.motionVertices = vertices.length / VERTEX_BYTES;
      chunks.push(vertices);
    }
    const bytes = [];
    let previous = 0;
    for (const i of indices) {
      const delta = i - previous;
      previous = i;
      let code = (delta << 1) ^ (delta >> 31);
      while (code >= 128) {
        bytes.push((code & 127) | 128);
        code >>>= 7;
      }
      bytes.push(code);
    }
    chunks.push(Buffer.from(bytes));
  }
  triangles += (entry.motion ?? entry.indices) / 3;
  cursor += entry.bytes + 9 * entry.vertices;
  base += entry.vertices;
}
const header = Buffer.from(JSON.stringify(entries)), size = Buffer.alloc(4);
size.writeUInt32LE(header.length);
const result = Buffer.concat([size, header, input.subarray(offset, cursor), ...chunks]);
decodePack(Uint8Array.from(result).buffer);
writeFileSync(path, gzipSync(result, {level: 9}));
console.log('Motion triangles', triangles);
