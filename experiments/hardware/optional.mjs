import { ScreenLod } from '@stage/engine/lod.ts';
import { gridPack } from '../webgpu/stage-limit.mjs';
import { gridShot } from '../../scripts/engine-bench/grid.mjs';

const pixels = .08, texels = .25;

export function fixedGrid(packs, config, shadowSize) {
  if (config.still) return packs;
  const shot = gridShot(config.width / config.height);
  return { ...packs, machine: gridPack(packs.machine, shot, config, { shadowSize, pixels, texels }) };
}

export function optimize(kind, renderer) {
  if (kind !== 'filtered') return null;
  const lod = new ScreenLod(pixels, texels);
  return (shot, draws, width, height) => lod.select(shot, draws, width, height, renderer.shadowSize);
}
