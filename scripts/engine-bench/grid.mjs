import { studioLight } from '@stage/look.ts';
import { pose, random, vec } from '@stage/engine/math.ts';

const seed = 0x72ad1234;

// Keep the CPU and GPU experiments on one RNG sequence without prescribing their storage layout.
export function seedGrid({ size }, { width, height, count, mixed }, put) {
  const aspect = width / height;
  const columns = Math.ceil(Math.sqrt(count * aspect));
  const step = Math.min(aspect / columns, 1 / Math.ceil(count / columns)) * 1.8;
  const scale = .82 * step / size.x;
  const rand = random(seed);
  for (let i = 0; i < count; i++) {
    // Translate 3 of 4 beyond both the camera and the light in the mixed case.
    const x = ((i % columns) + .5 - columns / 2) * step + (mixed && i % 4 ? 10 : 0);
    const y = (Math.floor(i / columns) + .5 - Math.ceil(count / columns) / 2) * step;
    const phase = 2 * Math.PI * rand(), amplitude = .3 + .6 * rand();
    const r = Math.fround(.35 + rand()), g = Math.fround(.3 + rand()), b = Math.fround(.45 + rand());
    put(i, x, y, phase, amplitude, r, g, b);
  }
  return { step, aspect, scale };
}

export function grid({ machine: pack }, config) {
  const { count, packed } = config;
  const mesh = pack.meshes.get('cartridge_label');
  const { min, size } = mesh;
  const cx = min.x + size.x / 2, cy = min.y + size.y / 2, cz = min.z + size.z / 2;
  const state = new Float32Array(count * 4);
  const draw = { mesh, pack, instances: [] };
  const data = packed ? new Float32Array(count * 16) : null;
  if (packed) draw.packed = { data, count };
  const { step, aspect, scale } = seedGrid(mesh, config, (i, x, y, phase, amplitude, r, g, b) => {
    const j = i * 4;
    state[j] = x;
    state[j + 1] = y;
    state[j + 2] = phase;
    state[j + 3] = amplitude;
    if (data) {
      data[i * 16 + 12] = r;
      data[i * 16 + 13] = g;
      data[i * 16 + 14] = b;
    } else draw.instances.push({ at: pose(vec()), tint: vec(r, g, b) });
  });
  const shot = gridShot(aspect);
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

export function gridShot(aspect) {
  return {
    camera: { eye: vec(0, 0, 6), target: vec(), fov: 2 * Math.atan(1 / 6), near: 1, far: 10 },
    focus: { center: vec(), radius: Math.hypot(aspect, 1) + .1 },
    light: studioLight(vec(.65, .45, .5), false, { softness: .04 }),
  };
}
