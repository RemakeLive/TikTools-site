import { grid } from '../../scripts/engine-bench/grid.mjs';

export function sceneFor(renderer, packs, config, tape, packed) {
  if (config.count) return grid(packs, { ...config, packed });
  const pictures = tape.pictures.map(source => renderer.picture(source));
  const frames = tape.frames.map(({ shot, draws, target }) => ({ shot, target,
    draws: draws.map(({ pack, mesh, picture, ...rest }) => ({
      ...rest, pack: packs[pack], mesh: packs[pack].meshes.get(mesh),
      picture: picture ? { ...picture, texture: pictures[picture.texture] } : undefined,
    })),
  }));
  return { frame: i => frames[i % frames.length], captures: frames.length };
}
