import { expect, test } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import { decodePack } from '../../landing/src/stage/engine/models.ts';
import { plainSurface } from '../../landing/src/stage/engine/renderer.ts';

test('the direct-light shader excludes translucent, textured and mixed special materials', async () => {
  const load = async (file: string) => {
    const packed = await Bun.file(new URL(`../../landing/src/stage/models/${file}.bin`, import.meta.url)).arrayBuffer();
    return decodePack(new Uint8Array(gunzipSync(packed)).buffer);
  };
  const machine = await load('machine');
  const gifts = await load('gifts');
  const shelf = await load('shelf');
  for (const name of ['frame', 'horn', 'crank', 'bell']) {
    expect(plainSurface(machine, machine.meshes.get(name)!)).toBe(true);
  }
  for (const name of ['glass', 'tv_screen', 'petal_1', 'rose_base', 'cartridge_label']) {
    expect(plainSurface(machine, machine.meshes.get(name)!)).toBe(false);
  }
  expect(plainSurface(machine, machine.meshes.get('cartridge_label')!, false)).toBe(true);
  expect(plainSurface(machine, machine.meshes.get('cartridge_label')!, true)).toBe(false);
  expect(plainSurface(gifts, gifts.meshes.get('coin')!)).toBe(true);
  expect(plainSurface(gifts, gifts.meshes.get('rose')!)).toBe(false);
  expect(plainSurface(shelf, shelf.meshes.get('label')!)).toBe(false);
  const mixed = { ...machine.meshes.get('frame')!, first: 0, count: machine.indices.length };
  expect(plainSurface(machine, mixed)).toBe(false);
});
