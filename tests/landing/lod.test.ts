import { expect, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { ScreenLod } from '../../landing/src/stage/engine/lod.ts';
import { add, cross, dot, normalize, pose, subtract, transform, turn, vec, type Vec3 } from '../../landing/src/stage/engine/math.ts';
import { decodePack, POSITION_STEPS, VERTEX_BYTES } from '../../landing/src/stage/engine/models.ts';
import { bounds, STRIDE, writeInstance } from '../../landing/src/stage/engine/packed.ts';
import type { Draw, Shot } from '../../landing/src/stage/engine/renderer.ts';
import { studioLight } from '../../landing/src/stage/look.ts';

const source = await Bun.file(new URL('../../landing/src/stage/models/machine.bin', import.meta.url)).arrayBuffer();
const pack = decodePack(new Uint8Array(gunzipSync(source)).buffer);
const mesh = pack.meshes.get('cartridge_label')!;
const center = add(mesh.min, vec(mesh.size.x / 2, mesh.size.y / 2, mesh.size.z / 2));
const width = 544, height = 306;
const shot: Shot = {
  camera: { eye: vec(0, 0, 6), target: vec(), fov: 2 * Math.atan(1 / 6), near: 1, far: 10 },
  focus: { center: vec(), radius: Math.hypot(width / height, 1) + .1 },
  light: studioLight(vec(.65, .45, .5), false, { softness: .04 }),
};

function label(scale: number | Vec3, z = 0) {
  const at = pose(vec(), turn(vec(0, 1, 0), .15), scale);
  return { at: { ...at, ...subtract(vec(0, 0, z), transform(at, center)) } };
}

function select(scale: number, shadow = 512, lod = new ScreenLod()) {
  return lod.select(shot, [{ pack, mesh, instances: [label(scale)] }], width, height, shadow)[0]!;
}

function geometry({ mesh, pack }: Draw) {
  const bytes = new DataView(pack.vertices);
  const indices = pack.indices.subarray(mesh.first, mesh.first + mesh.count);
  const point = (i: number) => add(mesh.min, vec(
    bytes.getUint16(i * VERTEX_BYTES, true) * mesh.size.x / POSITION_STEPS,
    bytes.getUint16(i * VERTEX_BYTES + 2, true) * mesh.size.y / POSITION_STEPS,
    bytes.getUint16(i * VERTEX_BYTES + 4, true) * mesh.size.z / POSITION_STEPS,
  ));
  return { indices, point, bytes };
}

test('rounded label tiers keep welded edges, winding, all retained attributes and the original culling box', () => {
  const base = Math.min(...geometry(select(.02)).indices);
  const tiers = [.0037, .002, .0015, .00025].map(s => select(s));
  expect(tiers.map(draw => draw.mesh.count / 3)).toEqual([76, 60, 44, 28]);
  for (const draw of tiers) {
    expect(draw.mesh.min).toBe(mesh.min);
    expect(draw.mesh.size).toBe(mesh.size);
    expect(draw.pack.meshes.get(draw.mesh.name)).toBe(draw.mesh);
    expect(draw.pack).toBe(tiers[0]!.pack);
    const { indices, point, bytes } = geometry(draw);
    const original = new Uint8Array(pack.vertices, base * VERTEX_BYTES, bytes.byteLength);
    expect(new Uint8Array(draw.pack.vertices)).toEqual(original);
    const edges = new Set<string>();
    for (let i = 0; i < indices.length; i += 3) {
      const a = point(indices[i]!), b = point(indices[i + 1]!), c = point(indices[i + 2]!);
      const n = cross(subtract(b, a), subtract(c, a));
      for (let j = 0; j < 3; j++) {
        const index = indices[i + j]!, at = index * VERTEX_BYTES + 8;
        const normal = vec(bytes.getInt8(at), bytes.getInt8(at + 1), bytes.getInt8(at + 2));
        expect(dot(n, normal)).toBeGreaterThan(0);
        edges.add(JSON.stringify(point(index)) + '|' + JSON.stringify(point(indices[i + (j + 1) % 3]!)));
      }
    }
    expect(edges.size).toBe(indices.length);
    for (const edge of edges) expect(edges.has(edge.split('|').reverse().join('|'))).toBe(true);
  }
});

test('projected outlines stay inside the camera and shadow limits, including nonuniform scale', () => {
  const lod = new ScreenLod();
  const key = normalize(shot.light.key);
  const side = normalize(cross(vec(0, 1, 0), key)), up = cross(key, side);
  for (const scale of [.00035, .0009, .0015, .003, .0037]) {
    const instance = label(vec(scale, scale * .83, scale * 1.05));
    const input = { pack, mesh, instances: [instance] };
    const [output] = lod.select(shot, [input], width, height, 512);
    expect(output!.mesh.count).toBeLessThan(mesh.count);
    const project = (draw: Draw) => {
      const { point, indices } = geometry(draw);
      return Array.from(new Set(indices), i => {
        const world = transform(instance.at, point(i));
        const c = height / (2 * Math.tan(.5 * shot.camera.fov) * (shot.camera.eye.z - world.z));
        const s = 512 / (2 * shot.focus.radius);
        return [[world.x * c, world.y * c], [dot(world, side) * s, dot(world, up) * s]];
      });
    };
    const before = project(input), after = project(output!);
    for (let axis = 0; axis < 128; axis++) {
      const x = Math.cos(axis * Math.PI / 64), y = Math.sin(axis * Math.PI / 64);
      for (const pass of [0, 1]) {
        const support = (points: typeof before) => Math.max(...points.map(p => p[pass]![0]! * x + p[pass]![1]! * y));
        expect(Math.abs(support(before) - support(after))).toBeLessThan(pass ? lod.texels : lod.pixels);
      }
    }
  }
});

test('near clipping, shadow resolution, backing resolution and hysteresis influence selection', () => {
  expect(select(.01).mesh).toBe(mesh);
  expect(select(.0037, 2048).mesh).toBe(mesh);
  const lod = new ScreenLod();
  const draw = { pack, mesh, instances: [label(.0037)] };
  expect(lod.select(shot, [draw], width * 2, height * 2, 512)[0]).toBe(draw);
  for (const z of [5, -4]) {
    const clipped = { ...draw, instances: [label(.00015, z)] };
    expect(lod.select(shot, [clipped], width, height, 512)[0]).toBe(clipped);
  }
  const levels = [.00192, .00165, .00155, .00176, .00184].map(s => select(s, 512, lod).mesh.count / 3);
  expect(levels).toEqual([60, 60, 44, 44, 60]);
  expect(() => new ScreenLod(0)).toThrow(RangeError);
});

test('mixed levels preserve every row, texture and flag, and uniform batches retain their input buffer', () => {
  const lod = new ScreenLod();
  const instances = [.0015, .01, .0015, .00025].map((s, i) => ({ ...label(s), tint: vec(i, 2, 3), glow: i }));
  const data = new Float32Array((instances.length + 2) * STRIDE).fill(-1);
  instances.forEach((instance, i) => writeInstance(data, (i + 1) * STRIDE, instance));
  const picture: Draw['picture'] = { texture: 3, across: [1, 0, 0, 0], upward: [0, 1, 0, 0] };
  const object = { pack, mesh, instances, picture, casts: false };
  const packed = { ...object, instances: [], packed: { data, offset: 1, count: instances.length } };
  for (const input of [object, packed]) {
    const groups = lod.select(shot, [input], width, height);
    expect(groups.map(g => g.mesh.count / 3)).toEqual([120, 44, 28]);
    const seen: number[] = [];
    for (const draw of groups) {
      expect(draw.picture).toBe(picture);
      expect(draw.casts).toBe(false);
      const group = draw.packed!;
      const from = bounds(group);
      for (let i = 0; i < group.count; i++) {
        const start = from + i * STRIDE, end = start + STRIDE;
        const id = group.data[end - 1]!;
        seen.push(id);
        expect(group.data.slice(start, end)).toEqual(data.slice((id + 1) * STRIDE, (id + 2) * STRIDE));
      }
    }
    expect(seen).toEqual([1, 0, 2, 3]);
  }
  const one = { ...packed, packed: { data, offset: 3, count: 1 } };
  expect(lod.select(shot, [one], width, height)[0]!.packed).toBe(one.packed);
  const glass = { ...packed, glass: true };
  const unrelated = { ...object, mesh: pack.meshes.get('crank')! };
  const other = lod.select(shot, [glass, unrelated], width, height);
  expect(other[0]).toBe(glass);
  expect(other[1]).toBe(unrelated);
  expect(() => lod.select(shot, [{ ...packed, instances }], width, height)).toThrow();
  expect(() => lod.select(shot, [{ ...packed, packed: { data, count: 9 } }], width, height)).toThrow(RangeError);
});
