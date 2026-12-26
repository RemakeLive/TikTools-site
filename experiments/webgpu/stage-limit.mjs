import { ScreenLod } from '@stage/engine/lod.ts';
import { add, dot, normalize, pose, subtract, times } from '@stage/engine/math.ts';
import { seedGrid } from '../../scripts/engine-bench/grid.mjs';

const aliases = new WeakMap();

/**
 * Pick once per fixed shot, grid configuration and backing/shadow size. Rebuild
 * on changes to any of these. No frames, GPU commands or readbacks are needed.
 * The label's original bounds still drive seeding and both visibility tests.
 */
export function gridPack(original, shot, config, { shadowSize = 2048, pixels = .08, texels = .25 } = {}) {
  const lod = new ScreenLod(pixels, texels);
  const mesh = original.meshes.get('cartridge_label');
  const { width, height, count } = config;
  if (!mesh || ![width, height, count, shadowSize].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw RangeError('Expected a cartridge grid with positive dimensions');
  }

  // Project the actual seeded centers once, including translated mixed grids.
  // The orbit in advance() adds a circle of radius .06 * step in XY and
  // excursions of .12 in Z. A Y rotation keeps every corner inside a cylinder.
  const { eye, target, near, far } = shot.camera;
  const f = normalize(subtract(target, eye));
  const origin = -dot(f, eye);
  let closest = Infinity, furthest = -Infinity;
  const { step, scale } = seedGrid(mesh, config, (_, x, y) => {
    const depth = origin + f.x * Math.fround(x) + f.y * Math.fround(y);
    closest = Math.min(closest, depth);
    furthest = Math.max(furthest, depth);
  });
  const half = times(mesh.size, .5);
  const local = add(mesh.min, half);
  const orbit = .06 * step * Math.hypot(f.x, f.y) + .12 * Math.abs(f.z);
  const radius = Math.hypot(half.x, half.z) * Math.hypot(f.x, f.z) + half.y * Math.abs(f.y);
  // Round outward to cover the f32 affine rows and trigonometric evaluation.
  const upperScale = scale * 1.001;
  const margin = 1e-5 * (1 + Math.hypot(eye.x, eye.y, eye.z) + scale * Math.hypot(local.x, local.y, local.z));
  const reach = orbit * 1.001 + radius * upperScale + margin;
  if (!(closest - reach > near && furthest + reach < far)) return original;

  // Put the proxy *center* at the nearest possible corner. Its nearest face
  // can only increase ScreenLod's magnification bound. Use the same shadow
  // texel cap and initial hysteresis as the CPU selector.
  const center = add(eye, times(f, closest - reach));
  const at = pose(subtract(center, times(local, upperScale)), undefined, upperScale);
  const source = { mesh, pack: original, instances: [{ at }] };
  const [selected] = lod.select(shot, [source], width, height, shadowSize);
  if (selected.mesh === mesh) return original;
  if (!aliases.has(selected.mesh)) {
    const meshes = new Map(selected.pack.meshes);
    meshes.set(mesh.name, selected.mesh);
    aliases.set(selected.mesh, { ...selected.pack, meshes });
  }
  return aliases.get(selected.mesh);
}
