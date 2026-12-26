import { add, normalize, orthographic, product, random, through, times, turn, vec, view } from '../../landing/src/stage/engine/math.ts';
import { studioLight } from '../../landing/src/stage/look.ts';
import { settings } from './kernel.js';

// Match CoinStacks.shoot at aspect 1.65 and the renderer's directional light.
// Synthetic poses deliberately stress both complete and divergent draw ranges.
export function fixture(mesh, n, mixed) {
  const next = random(11);
  const target = vec(0, 47, 0);
  const distance = 88 / Math.tan(.44 / 2);
  const eye = add(target, vec(-.34 * distance, .6 * distance, .74 * distance));
  const camera = through({ eye, target, fov: .44, near: distance * .4, far: distance * 2.4 }, 1.65);
  const key = normalize(studioLight(vec(), false).key);
  const light = product(orthographic(150, 1, 600), view(add(target, times(key, 300)), target));
  const poses = new Float64Array(n * 14);
  for (let i = 0; i < n; i++) {
    const spread = mixed ? 260 : 36;
    const dx = (next() * 2 - 1) * spread;
    const dy = (next() * 2 - 1) * spread;
    const dz = (next() * 2 - 1) * spread;
    const q = turn(vec(next(), next(), next()), next() * 2 * Math.PI);
    const scale = .5 + next() * .5;
    poses.set([dx, 47 + dy, dz, q.x, q.y, q.z, q.w, scale, scale * 1.45, scale, next(), next(), next(), next()], i * 14);
  }
  return { poses, camera, light, scene: settings(mesh, camera, light) };
}
