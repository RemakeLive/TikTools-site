import { OrbitMotion } from '@stage/engine/orbit.ts';
import { add, normalize, orthographic, outside, pose, product, through, times, vec, view } from '@stage/engine/math.ts';
import { gridShot, seedGrid } from '../../scripts/engine-bench/grid.mjs';

// Fixed camera, light, mesh and motion envelope. Reject a seed only when its
// entire swept box misses both frusta. Preserve seed order and all RNG calls.
function compact(seeds, shot, aspect, size, { scale, radius, depth }) {
  const eye = through(shot.camera, aspect);
  const { center, radius: focus } = shot.focus;
  const key = normalize(shot.light.key);
  const sun = product(orthographic(focus, 1, focus * 4), view(add(center, times(key, focus * 2)), center));
  const reach = Math.hypot(size.x, size.z) * scale / 2;
  const half = vec(reach + radius, size.y * scale / 2 + radius, reach + depth);
  const min = times(half, -1), box = times(half, 2);
  const at = pose(vec());
  let end = 0;
  for (let i = 0; i < seeds.length; i += 8) {
    at.x = seeds[i];
    at.y = seeds[i + 1];
    if (outside(eye, at, min, box) && outside(sun, at, min, box)) continue;
    if (i !== end) seeds.copyWithin(end, i, i + 8);
    end += 8;
  }
  return seeds.subarray(0, end);
}

/** Rebuild on any change to the grid or shot, including its aspect ratio. */
export function orbitGrid({ machine: pack }, config) {
  const mesh = pack.meshes.get('cartridge_label');
  if (!mesh || ![config.count, config.width, config.height].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw RangeError('Expected a cartridge grid with positive dimensions');
  }
  const seeds = new Float32Array(config.count * 8);
  const { step, aspect, scale } = seedGrid(mesh, config, (i, x, y, phase, amplitude, r, g, b) => {
    const j = i * 8;
    // Match grid()'s initial f32 rounding before converting to a unit vector.
    const p = Math.fround(phase);
    seeds[j] = x;
    seeds[j + 1] = y;
    seeds[j + 2] = Math.sin(p);
    seeds[j + 3] = Math.cos(p);
    seeds[j + 4] = r;
    seeds[j + 5] = g;
    seeds[j + 6] = b;
    seeds[j + 7] = amplitude;
  });
  const shot = gridShot(aspect);
  const shape = { pivot: add(mesh.min, times(mesh.size, .5)), scale, radius: .06 * step, depth: .12 };
  const visible = config.mixed ? compact(seeds, shot, aspect, mesh.size, shape) : seeds;
  const motion = new OrbitMotion(visible, shape);
  const draws = [{ mesh, pack, motion, instances: [] }];
  return {
    motion,
    frame(index) {
      motion.phase = index * .05;
      return { shot, draws, target: index };
    },
  };
}
