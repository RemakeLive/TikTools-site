// Fixed camera from engine-bench/grid: eye (0,0,6), tan(fov/2)=1/6, near 1, far 10.
struct Grid {
  frame: f32, step: f32, scale: f32, aspect: f32,
  center: vec3f, steps: f32,
  size: vec3f, radius: f32,
}
struct Seed { motion: vec4f, tint: vec4f }
struct Instance { x: vec4f, y: vec4f, z: vec4f, tintId: vec4f }
struct Draw {
  indexCount: u32, instanceCount: atomic<u32>, firstIndex: u32,
  baseVertex: i32, firstInstance: u32,
}
@group(0) @binding(0) var<uniform> grid: Grid;
@group(0) @binding(1) var<storage, read> seeds: array<Seed>;
@group(0) @binding(2) var<storage, read_write> instances: array<Instance>;
@group(0) @binding(3) var<storage, read_write> draw: Draw;

@compute @workgroup_size(64)
fn update(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x;
  if (i >= arrayLength(&seeds)) { return; }
  let seed = seeds[i];
  let phase = seed.motion.z + grid.frame * 0.05;
  let s = sin(phase);
  let c = cos(phase);
  let center = vec3f(seed.motion.xy + grid.step * 0.06 * vec2f(c, s), 0.12 * c);

  // Conservative sphere tests against the six planes before building affine rows.
  let depth = 6.0 - center.z;
  let slope = vec2f(grid.aspect, 1.0) / 6.0;
  let reach = grid.radius * sqrt(vec2f(1.0) + slope * slope);
  if (depth < 1.0 - grid.radius || depth > 10.0 + grid.radius ||
      any(abs(center.xy) > slope * depth + reach)) { return; }

  let angle = s * seed.motion.w;
  let xx = grid.scale * cos(angle);
  let xz = grid.scale * sin(angle);
  let x = vec3f(xx, 0.0, xz);
  let y = vec3f(0.0, grid.scale, 0.0);
  let z = vec3f(-xz, 0.0, xx);
  // Opaque batch only. Atomic append does not preserve submission order.
  let out = atomicAdd(&draw.instanceCount, 1u);
  instances[out] = Instance(vec4f(x, center.x - dot(x, grid.center)),
                            vec4f(y, center.y - dot(y, grid.center)),
                            vec4f(z, center.z - dot(z, grid.center)),
                            vec4f(seed.tint.rgb, f32(i)));
}

struct Vertex {
  @builtin(position) position: vec4f,
  @location(0) color: vec3f,
}
@vertex
fn project(@location(0) pos: vec4u, @location(1) normal: vec4f, @location(2) color: vec4f,
           @location(3) x: vec4f, @location(4) y: vec4f, @location(5) z: vec4f,
           @location(6) tintId: vec4f) -> Vertex {
  let local = vec4f(grid.center + grid.size * (vec3f(pos.xyz) / grid.steps - 0.5), 1.0);
  let world = vec3f(dot(x, local), dot(y, local), dot(z, local));
  let depth = 6.0 - world.z;
  let clip = vec4f(world.x * 6.0 / grid.aspect, world.y * 6.0, (depth - 1.0) * (10.0 / 9.0), depth);
  let n = normalize(vec3f(dot(x.xyz, normal.xyz), dot(y.xyz, normal.xyz), dot(z.xyz, normal.xyz)));
  let light = 0.45 + 0.55 * max(dot(n, normalize(vec3f(-0.5, 0.95, 0.72))), 0.0);
  let occlusion = f32(pos.w >> 8u) / 252.0;
  return Vertex(clip, color.rgb * tintId.rgb * light * occlusion);
}

@fragment
fn shade(v: Vertex) -> @location(0) vec4f {
  return vec4f(v.color, 1.0);
}
