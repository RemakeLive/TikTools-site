// Prefix of the shared scene uniform. Both matrices use the original GL clip space.
struct Projections { eye: mat4x4f, sun: mat4x4f }
struct Grid {
  frame: f32, step: f32, scale: f32, padding: f32,
  center: vec3f, halfSize: vec3f,
}
struct Seed { motion: vec4f, tint: vec4f }
struct Instance { x: vec4f, y: vec4f, z: vec4f, tintGlow: vec4f }
struct DrawIndexed {
  indexCount: u32, instanceCount: atomic<u32>, firstIndex: u32,
  baseVertex: i32, firstInstance: u32,
}
@group(0) @binding(0) var<uniform> projections: Projections;
@group(0) @binding(1) var<uniform> grid: Grid;
@group(0) @binding(2) var<storage, read> seeds: array<Seed>;
@group(0) @binding(3) var<storage, read_write> streams: array<Instance>;
@group(0) @binding(4) var<storage, read_write> commands: array<DrawIndexed, 2>;

// Same six plane tests and conservative oriented box as PackedVisibility.
// A center inside the clip volume needs no radius tests.
fn visible(m: mat4x4f, center: vec3f, basis: mat3x3f) -> bool {
  let clip = m * vec4f(center, 1.0);
  if (all(abs(clip.xyz) <= vec3f(clip.w))) { return true; }
  let rows = transpose(m);
  for (var axis = 0u; axis < 3u; axis++) {
    for (var sign = -1.0; sign <= 1.0; sign += 2.0) {
      let distance = clip.w + sign * clip[axis];
      if (distance < 0.0) {
        let n = rows[3].xyz + sign * rows[axis].xyz;
        let radius = dot(abs(n * basis), grid.halfSize);
        if (distance < -1.001 * radius - 0.001) { return false; }
      }
    }
  }
  return true;
}

@compute @workgroup_size(64)
fn advance(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  let count = arrayLength(&seeds);
  if (i >= count) { return; }
  let seed = seeds[i];
  let phase = seed.motion.z + grid.frame * 0.05;
  let s = sin(phase);
  let c = cos(phase);
  let center = vec3f(seed.motion.xy + grid.step * 0.06 * vec2f(c, s), 0.12 * c);
  let angle = s * seed.motion.w;
  let xx = grid.scale * cos(angle);
  let xz = grid.scale * sin(angle);
  let x = vec3f(xx, 0.0, xz);
  let y = vec3f(0.0, grid.scale, 0.0);
  let z = vec3f(-xz, 0.0, xx);
  let basis = transpose(mat3x3f(x, y, z));
  let eye = visible(projections.eye, center, basis);
  let sun = visible(projections.sun, center, basis);
  if (!eye && !sun) { return; }

  let translation = center - basis * grid.center;
  let instance = Instance(vec4f(x, translation.x), vec4f(y, translation.y),
                          vec4f(z, translation.z), seed.tint);
  // Unordered compaction is safe for this opaque batch only. Two vertex ranges
  // avoid the optional indirect-first-instance feature and CPU count readback.
  if (eye) {
    streams[atomicAdd(&commands[0].instanceCount, 1u)] = instance;
  }
  if (sun) {
    streams[count + atomicAdd(&commands[1].instanceCount, 1u)] = instance;
  }
}
