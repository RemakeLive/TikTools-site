// The 6 box parameters and 12 frustum planes are constant across a mesh.
export function settings({ min, size }, camera, light) {
  const data = new Float64Array(54);
  data.set([min.x + size.x / 2, min.y + size.y / 2, min.z + size.z / 2, size.x / 2, size.y / 2, size.z / 2]);
  let cursor = 6;
  for (const m of [camera, light]) {
    for (let axis = 0; axis < 3; axis++) {
      for (let col = 0; col < 16; col += 4) {
        data[cursor++] = m[col + 3] - m[col + axis];
        data[cursor++] = m[col + 3] + m[col + axis];
      }
    }
  }
  return data;
}

function outside(scene, start, x, y, z, m) {
  for (let i = start; i < start + 24; i += 8) {
    for (let j = i; j <= i + 1; j++) {
      const a = scene[j], b = scene[j + 2], c = scene[j + 4], d = scene[j + 6];
      const reach = Math.abs(a * m[0] + b * m[4] + c * m[8]) * scene[3]
        + Math.abs(a * m[1] + b * m[5] + c * m[9]) * scene[4]
        + Math.abs(a * m[2] + b * m[6] + c * m[10]) * scene[5];
      if (a * x + b * y + c * z + d < -reach * 1.001 - 1e-3) return true;
    }
  }
  return false;
}

function write(rows, index, matrix, poses, offset) {
  const at = index * 16;
  for (let j = 0; j < 12; j++) rows[at + j] = matrix[j];
  for (let j = 0; j < 4; j++) rows[at + 12 + j] = poses[offset + 10 + j];
}

// Allocation-free JS control. Reuse the camera prefix for identical shadow sets.
export function javascript(scene, poses) {
  const n = poses.length / 14;
  const rows = new Float32Array(n * 32);
  const ranges = new Uint32Array(3);
  const m = new Float64Array(12);
  const cx = scene[0], cy = scene[1], cz = scene[2];
  function fill(dy, casts) {
    let visible = 0, shadows = 0, same = true;
    for (let i = 0; i < poses.length; i += 14) {
      const x = poses[i + 3], y = poses[i + 4], z = poses[i + 5], w = poses[i + 6];
      const sx = poses[i + 7], sy = poses[i + 8], sz = poses[i + 9];
      m[0] = (1 - 2 * (y*y + z*z)) * sx; m[1] = 2 * (x*y - z*w) * sy; m[2] = 2 * (x*z + y*w) * sz;
      m[4] = 2 * (x*y + z*w) * sx; m[5] = (1 - 2 * (x*x + z*z)) * sy; m[6] = 2 * (y*z - x*w) * sz;
      m[8] = 2 * (x*z - y*w) * sx; m[9] = 2 * (y*z + x*w) * sy; m[10] = (1 - 2 * (x*x + y*y)) * sz;
      m[3] = poses[i]; m[7] = poses[i + 1] + dy; m[11] = poses[i + 2];
      const px = m[0]*cx + m[1]*cy + m[2]*cz + m[3];
      const py = m[4]*cx + m[5]*cy + m[6]*cz + m[7];
      const pz = m[8]*cx + m[9]*cy + m[10]*cz + m[11];
      const draw = !outside(scene, 6, px, py, pz, m);
      const shadow = casts && !outside(scene, 30, px, py, pz, m);
      if (same && draw !== shadow) {
        rows.copyWithin(n * 16, 0, visible * 16);
        shadows = visible;
        same = false;
      }
      if (draw) write(rows, visible++, m, poses, i);
      if (shadow && !same) write(rows, n + shadows++, m, poses, i);
    }
    if (!same) rows.copyWithin(visible * 16, n * 16, (n + shadows) * 16);
    ranges[0] = visible;
    ranges[1] = same ? 0 : visible;
    ranges[2] = same ? visible : shadows;
  }
  return { fill, ranges, rows };
}

export function wasm(module, scene, input) {
  const api = new WebAssembly.Instance(module).exports;
  const n = input.length / 14;
  api.init(n);
  const buffer = api.memory.buffer;
  new Float64Array(buffer, api.scene(), scene.length).set(scene);
  const poses = new Float64Array(buffer, api.poses(), input.length);
  poses.set(input);
  const rows = new Float32Array(buffer, api.rows(), n * 32);
  const ranges = new Uint32Array(buffer, api.ranges(), 3);
  return {
    rows, ranges, fill: api.fill, bytes: buffer.byteLength,
    copied(dy, casts) {
      poses.set(input);
      api.fill(dy, casts);
    },
  };
}
