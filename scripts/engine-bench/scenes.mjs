import { Machine } from '@stage/machine.ts';
import { broadcast, cartridgeLabel } from '@stage/pictures.ts';
import { studioLight } from '@stage/look.ts';
import { pose, random, vec } from '@stage/engine/math.ts';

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

const seed = 0x72ad1234;

export function grid({ machine: pack }, { width, height, count, mixed, packed }) {
  const mesh = pack.meshes.get('cartridge_label');
  const { min, size } = mesh;
  const cx = min.x + size.x / 2, cy = min.y + size.y / 2, cz = min.z + size.z / 2;
  const aspect = width / height;
  const columns = Math.ceil(Math.sqrt(count * aspect));
  const step = Math.min(aspect / columns, 1 / Math.ceil(count / columns)) * 1.8;
  const scale = .82 * step / size.x;
  const shot = {
    camera: { eye: vec(0, 0, 6), target: vec(), fov: 2 * Math.atan(1 / 6), near: 1, far: 10 },
    focus: { center: vec(), radius: Math.hypot(aspect, 1) + .1 },
    light: studioLight(vec(.65, .45, .5), false, { softness: .04 }),
  };
  const rand = random(seed);
  const state = new Float32Array(count * 4);
  const draw = { mesh, pack, instances: [] };
  const data = packed ? new Float32Array(count * 16) : null;
  if (packed) draw.packed = { data, count };
  for (let i = 0; i < count; i++) {
    const j = i * 4;
    // Translate 3 of 4 beyond both the camera and the light in the mixed case.
    state[j] = ((i % columns) + .5 - columns / 2) * step + (mixed && i % 4 ? 10 : 0);
    state[j + 1] = (Math.floor(i / columns) + .5 - Math.ceil(count / columns) / 2) * step;
    state[j + 2] = 2 * Math.PI * rand();
    state[j + 3] = .3 + .6 * rand();
    const r = Math.fround(.35 + rand()), g = Math.fround(.3 + rand()), b = Math.fround(.45 + rand());
    if (data) {
      data[i * 16 + 12] = r;
      data[i * 16 + 13] = g;
      data[i * 16 + 14] = b;
    } else draw.instances.push({ at: pose(vec()), tint: vec(r, g, b) });
  }
  const draws = [draw];
  function frame(index) {
    for (let i = 0; i < count; i++) {
      const j = i * 4, offset = i * 16;
      const phase = state[j + 2] + index * .05;
      const s = Math.sin(phase), c = Math.cos(phase);
      const angle = s * state[j + 3];
      const xx = Math.fround(scale * Math.cos(angle)), xz = Math.fround(scale * Math.sin(angle));
      const x = Math.fround(state[j] + step * .06 * c - xx * cx - xz * cz);
      const y = Math.fround(state[j + 1] + step * .06 * s - scale * cy);
      const z = Math.fround(.12 * c + xz * cx - xx * cz);
      if (data) {
        data[offset] = xx; data[offset + 2] = xz; data[offset + 3] = x;
        data[offset + 5] = scale; data[offset + 7] = y;
        data[offset + 8] = -xz; data[offset + 10] = xx; data[offset + 11] = z;
      } else {
        const a = draw.instances[i].at;
        a.xx = xx; a.xz = xz; a.x = x;
        a.yy = Math.fround(scale); a.y = y;
        a.zx = -xz; a.zz = xx; a.z = z;
      }
    }
    return { shot, draws, target: index };
  }
  return { frame, captures: 1, seed, stateBytes: state.byteLength, packedBytes: data?.byteLength ?? 0 };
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
