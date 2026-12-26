import { Machine } from '@stage/machine.ts';
import { broadcast, cartridgeLabel } from '@stage/pictures.ts';
export { grid } from './grid.mjs';

const poses = [.7, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

export function story(renderer, { machine, gifts }, css) {
  const scene = new Machine(machine, gifts);
  scene.label = { texture: renderer.picture(cartridgeLabel('brand', '#ffbf3a', 'TikTools')), ...Machine.labelMap };
  const screen = broadcast({ name: 'ReMake', message: 'TikTools', tone: ['#4ac6eb', '#4583ed'] });
  scene.screen = { texture: renderer.picture(screen), ...Machine.screenMap };
  scene.resize(css);
  scene.prepare(Infinity);
  // Freeze the input to render(). A slower renderer must never skip a pose.
  const frames = poses.map(target => {
    scene.target = target;
    scene.jump();
    scene.update(1 / 30, false);
    return { target, ...scene.shoot(css) };
  });
  return { frame: i => frames[i % frames.length], captures: poses.length };
}

// Compare every instance at float upload precision, independent of input API.
// Run on the untimed capture pass to avoid charging one representation for conversion.
export function signature({ shot, draws }) {
  let hash = 0;
  function update(words) {
    for (let i = 0; i < words.length; i++) hash = Math.imul(hash, 31) + words[i] | 0;
  }
  update(new TextEncoder().encode(JSON.stringify(shot)));
  const row = new Float32Array(16);
  const words = new Int32Array(row.buffer);
  for (const { mesh, instances, packed } of draws) {
    update(new TextEncoder().encode(mesh.name));
    if (packed) update(new Int32Array(packed.data.buffer));
    for (const { at: a, tint, glow } of instances) {
      row.set([a.xx, a.xy, a.xz, a.x, a.yx, a.yy, a.yz, a.y, a.zx, a.zy, a.zz, a.z,
        tint?.x ?? 1, tint?.y ?? 1, tint?.z ?? 1, glow ?? 0]);
      update(words);
    }
  }
  return hash;
}
