// Lighting and material definitions mirror landing/src/stage/engine/shaders.ts.
// Bake the same Vogel points into each pipeline. Explicit taps keep the disk
// out of dynamically indexed private memory on software adapters.
function shadowDisk(taps) {
  return Array.from({ length: taps }, (_, i) => {
    const radius = Math.sqrt((i + 0.5) / taps);
    const angle = i * 2.39996323;
    const x = (radius * Math.cos(angle)).toFixed(8);
    const y = (radius * Math.sin(angle)).toFixed(8);
    return `sum += compareDepth(at, basis * vec2f(${x}, ${y}));`;
  }).join('\n  ');
}

export function stageWGSL(taps = 4) {
  if (![4, 8, 14].includes(taps)) throw new RangeError('Expected 4, 8 or 14 shadow taps');
  return /* wgsl */ `
struct Scene {
  viewProjection: mat4x4f,
  light: mat4x4f,
  eye: vec3f, exposure: f32,
  key: vec3f, softness: f32,
  keySide: vec3f, lift: f32,
  keyColor: vec3f, height: f32,
  sky: vec3f, width: f32,
  floor: vec3f,
  boxes: vec3f,
  lantern: vec3f, lanternReach: f32,
  lanternColor: vec3f,
  plane: vec4f,
  shade: vec4f,
  foot: vec4f,
  depth: f32,
}
struct Mesh {
  minimum: vec3f, hasPicture: f32,
  sizePerStep: vec3f,
  across: vec4f,
  upward: vec4f,
  pictureArea: vec4f,
}
@group(0) @binding(0) var<uniform> scene: Scene;
@group(0) @binding(1) var frame: texture_2d<f32>;
@group(1) @binding(0) var<uniform> mesh: Mesh;
@group(1) @binding(1) var pictureTexture: texture_2d<f32>;
@group(1) @binding(2) var pictureSampler: sampler;
@group(2) @binding(0) var shadowMap: texture_depth_2d;
@group(2) @binding(1) var shadowSampler: sampler_comparison;

// Keep the original projection matrices and the original CPU visibility tests.
// WebGPU clips at 0..w in Z. The orthographic light always has w=1.
fn clip(p: vec4f) -> vec4f {
  return vec4f(p.xy, (p.z + p.w) * 0.5, p.w);
}
fn shadowPosition(world: vec3f) -> vec3f {
  return (scene.light * vec4f(world, 1.0)).xyz * 0.5 + vec3f(0.5);
}
fn unpackPosition(pos: vec4u) -> vec4f {
  return vec4f(vec3f(pos.xyz) * mesh.sizePerStep + mesh.minimum, 1.0);
}
fn transform(local: vec4f, x: vec4f, y: vec4f, z: vec4f) -> vec3f {
  return vec3f(dot(x, local), dot(y, local), dot(z, local));
}

@vertex
fn depthVertex(@location(0) pos: vec4u, @location(4) x: vec4f, @location(5) y: vec4f,
               @location(6) z: vec4f) -> @builtin(position) vec4f {
  let world = transform(unpackPosition(pos), x, y, z);
  return clip(scene.light * vec4f(world, 1.0));
}

struct Solid {
  @builtin(position) position: vec4f,
  @location(0) world: vec3f,
  @location(1) normal: vec3f,
  @location(2) base: vec3f,
  @location(3) shadow: vec3f,
  @location(4) picture: vec2f,
  @location(5) openness: f32,
  @location(6) glow: f32,
  @location(7) @interpolate(flat) material: u32,
}
@vertex
fn solidVertex(@location(0) pos: vec4u, @location(1) normal: vec4f, @location(2) color: vec4f,
               @location(4) x: vec4f, @location(5) y: vec4f, @location(6) z: vec4f,
               @location(7) tint: vec4f) -> Solid {
  let local = unpackPosition(pos);
  var v: Solid;
  v.world = transform(local, x, y, z);
  // The cofactor transform handles nonuniformly scaled meshes.
  v.normal = normalize(vec3f(
    dot(cross(y.xyz, z.xyz), normal.xyz),
    dot(cross(z.xyz, x.xyz), normal.xyz),
    dot(cross(x.xyz, y.xyz), normal.xyz)
  ));
  v.base = pow(color.rgb, vec3f(2.2)) * tint.rgb;
  v.glow = tint.a;
  // Last uint16 lane holds material and occlusion as two little-endian bytes.
  v.openness = f32(pos.w >> 8u) / 252.0;
  v.material = pos.w & 255u;
  v.picture = vec2f(dot(mesh.across, local), dot(mesh.upward, local));
  v.shadow = shadowPosition(v.world + v.normal * scene.lift);
  v.position = clip(scene.viewProjection * vec4f(v.world, 1.0));
  return v;
}

// Keep the PCF rotation in WebGL pixel coordinates. Flip the final tap
// (including its Y offset) to address the top-left WebGPU depth texture.
fn compareDepth(at: vec3f, offset: vec2f) -> f32 {
  let uv = at.xy + offset;
  return textureSampleCompareLevel(shadowMap, shadowSampler, vec2f(uv.x, 1.0 - uv.y), at.z);
}
fn lit(at: vec3f, spread: f32, pixel: vec2f) -> f32 {
  if (any(at < vec3f(0.0)) || any(at > vec3f(1.0))) { return 1.0; }
  let coord = vec2f(pixel.x, scene.height - pixel.y);
  let angle = 6.2831853 * fract(52.9829189 * fract(dot(coord, vec2f(0.06711056, 0.00583715))));
  let axis = vec2f(cos(angle), sin(angle)) * spread;
  let basis = mat2x2f(axis, vec2f(-axis.y, axis.x));
  var sum = 0.0;
  ${shadowDisk(taps)}
  return sum / ${taps}.0;
}

// Roughness, metalness, clear coat, translucency, in model pack order.
const SURFACES = array<vec4f, 8>(
  vec4f(0.38, 0.0, 1.0, 0.0), vec4f(0.26, 0.74, 0.3, 0.0),
  vec4f(0.62, 0.0, 0.12, 0.0), vec4f(0.58, 0.0, 0.1, 0.62),
  vec4f(0.5, 0.0, 0.2, 0.4), vec4f(0.04, 0.0, 1.0, 0.0),
  vec4f(0.2, 0.0, 1.0, 0.0), vec4f(0.62, 0.0, 0.3, 0.0)
);

fn softbox(d: vec3f, light: vec3f, side: vec3f, extent: vec2f, blur: f32) -> f32 {
  let facing = dot(d, light);
  let p = vec2f(dot(d, side), dot(d, cross(light, side))) / max(facing, 0.001);
  let edge = vec2f(1.0) - smoothstep(extent - vec2f(blur), extent + vec2f(blur), abs(p));
  return edge.x * edge.y * smoothstep(0.0, 0.25, facing);
}

fn studio(d: vec3f, rough: f32, key: f32, below: vec3f) -> vec3f {
  let blur = 0.02 + rough * rough * 1.7;
  let dim = 1.0 / (1.0 + rough * rough * 2.6);
  let horizon = 0.1 + rough;
  var light = mix(below, scene.sky, smoothstep(-horizon, horizon * 1.15, d.y));
  light *= 1.0 - 0.42 * (1.0 - rough) * exp(-22.0 * d.y * d.y);
  light += scene.keyColor * scene.boxes.x * dim * key
    * softbox(d, scene.key, scene.keySide, vec2f(0.52, 0.4), blur);
  light += vec3f(1.0, 0.97, 0.94) * scene.boxes.y * dim
    * softbox(d, vec3f(-0.916, 0.275, 0.293), vec3f(0.0, 0.729, -0.684), vec2f(0.85, 0.13), blur);
  light += vec3f(0.9, 0.97, 1.0) * scene.boxes.z * dim
    * softbox(d, vec3f(0.744, 0.33, -0.581), vec3f(0.0, 0.87, 0.493), vec2f(0.8, 0.2), blur);
  return light;
}

fn bounce(openness: f32, albedo: vec3f) -> vec3f {
  let a = 2.0404 * albedo - vec3f(0.3324);
  let b = -4.7951 * albedo + vec3f(0.6417);
  let c = 2.7552 * albedo + vec3f(0.6903);
  return max(vec3f(openness), ((openness * a + b) * openness + c) * openness);
}

fn develop(color: vec3f) -> vec3f {
  var c = color * scene.exposure;
  let low = min(c.r, min(c.g, c.b));
  c -= vec3f(select(0.04, low - 6.25 * low * low, low < 0.08));
  let peak = max(c.r, max(c.g, c.b));
  if (peak > 0.76) {
    let next = 1.0 - 0.0576 / (peak - 0.52);
    c = mix(c * next / peak, vec3f(next), 1.0 - 1.0 / (0.15 * (peak - next) + 1.0));
  }
  let high = 1.055 * pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.4)) - vec3f(0.055);
  return mix(c * 12.92, high, step(vec3f(0.0031308), c));
}

fn shade(v: Solid, plain: bool, picture: vec2f, ink: vec4f, scanWidth: f32) -> vec4f {
  let surface = SURFACES[v.material];
  let below = mix(scene.floor, vec3f(dot(scene.floor, vec3f(0.34, 0.46, 0.2))), surface.y * 0.75);
  let normal = normalize(v.normal);
  let toEye = normalize(scene.eye - v.world);
  let facing = saturate(dot(normal, toEye));
  let mirrored = reflect(-toEye, normal);
  let edge = pow(1.0 - facing, 5.0);
  let key = lit(v.shadow, scene.softness, v.position.xy);
  let glossy = studio(mirrored, 0.06, key, below);
  var base = v.base;
  if (!plain) {
    if (v.material == 7u) { base = mix(base, pow(ink.rgb, vec3f(2.2)), ink.a); }
    if (v.material == 5u) {
      let color = glossy * (0.05 + 0.95 * edge) + vec3f(0.05 * edge);
      let cover = saturate(0.05 + 0.5 * edge + max(color.r, max(color.g, color.b)) * 0.55);
      return vec4f(develop(color) * cover, cover);
    }
    if (v.material == 6u) {
      let centered = picture * 2.0 - vec2f(1.0);
      let contrast = 1.0 - smoothstep(0.25, 0.5, scanWidth);
      var glass = pow(ink.rgb, vec3f(2.2)) * (0.82 + contrast * 0.18 * cos(picture.y * 6.2831853 * 58.0));
      glass *= 1.0 - smoothstep(0.55, 1.5, length(centered * centered));
      let color = glass * (0.012 + v.glow) + glossy * (0.05 + 0.95 * edge) * 0.8;
      return vec4f(develop(color), 1.0);
    }
  }
  let sheen = saturate(pow(facing + v.openness, exp2(-16.0 * surface.x - 1.0)) - 1.0 + v.openness);
  let toKey = dot(normal, scene.key);
  let wrap = surface.w * 0.45;
  let around = studio(normal, 1.0, key, below);
  var received = around * bounce(v.openness, base)
    + scene.keyColor * max((toKey + wrap) / (1.0 + wrap), 0.0) * mix(key, 1.0, wrap * 0.35)
    * mix(1.0, v.openness, 0.35);
  var color: vec3f;
  if (plain) {
    color = base * (1.0 - surface.y) * received;
  } else {
    let toLantern = (scene.lantern - v.world) / scene.lanternReach;
    let near = 1.0 / (1.0 + 3.0 * dot(toLantern, toLantern));
    let lantern = scene.lanternColor * near * near * v.openness;
    let direction = normalize(toLantern);
    received += lantern * saturate(dot(normal, direction) * 0.7 + 0.3);
    color = base * (1.0 - surface.y) * received;
    color += lantern * (surface.y * base + vec3f(0.05)) * pow(max(dot(mirrored, direction), 0.0), 24.0) * 3.0;
    color += base * sqrt(base) * scene.keyColor * max(-toKey, 0.0) * surface.w * v.openness;
    color += (base * 0.5 + vec3f(0.08)) * surface.w * pow(1.0 - facing, 3.0) * around * v.openness;
  }
  let tint = mix(vec3f(0.04), base, surface.y);
  let fresnel = tint + (max(vec3f(1.0 - surface.x), tint) - tint) * edge;
  color += studio(mirrored, surface.x, key, below) * fresnel * sheen;
  let coat = (0.04 + 0.96 * edge) * surface.z;
  color = color * (1.0 - coat * 0.7) + glossy * coat * sheen;
  color += base * v.glow;
  return vec4f(develop(color), 1.0);
}

@fragment
fn solidFragment(v: Solid) -> @location(0) vec4f {
  let picture = saturate(v.picture);
  var ink = vec4f(0.0);
  var scanWidth = 0.0;
  // Texture derivatives and TV scan lines need uniform control flow. Keep
  // both ahead of the material split, including mixed-material meshes.
  if (mesh.hasPicture != 0.0) {
    ink = textureSample(pictureTexture, pictureSampler, mesh.pictureArea.xy + picture * mesh.pictureArea.zw);
    scanWidth = fwidth(picture.y) * 58.0;
  }
  return shade(v, false, picture, ink, scanWidth);
}

@fragment
fn plainFragment(v: Solid) -> @location(0) vec4f {
  return shade(v, true, vec2f(0.0), vec4f(0.0), 0.0);
}

fn corner(index: u32) -> vec2f {
  return vec2f(f32(index & 1u), f32(index >> 1u)) * 2.0 - vec2f(1.0);
}

struct Ground {
  @builtin(position) position: vec4f,
  @location(0) corner: vec2f,
  @location(1) place: vec2f,
  @location(2) shadow: vec3f,
}
@vertex
fn groundVertex(@builtin(vertex_index) index: u32) -> Ground {
  let c = corner(index);
  let place = scene.plane.xz + c * scene.plane.w;
  let world = vec3f(place.x, scene.plane.y, place.y);
  return Ground(clip(scene.viewProjection * vec4f(world, 1.0)), c, place, shadowPosition(world));
}

@fragment
fn groundFragment(v: Ground) -> @location(0) vec4f {
  var dark = 1.0 - lit(v.shadow, scene.softness * 1.6, v.position.xy);
  if (scene.foot.z > 0.0) {
    let d = max(abs(v.place) - scene.foot.xy, vec2f(0.0));
    dark = 1.0 - (1.0 - dark) * (1.0 - scene.foot.w * exp(-dot(d, d) / (scene.foot.z * scene.foot.z)));
  }
  let cover = dark * scene.shade.a * (1.0 - smoothstep(0.4, 1.0, length(v.corner)))
    * (1.0 - smoothstep(scene.depth * 0.6, scene.depth, abs(v.place.y)));
  return vec4f(pow(scene.shade.rgb, vec3f(1.0 / 2.2)) * cover, cover);
}

@vertex
fn resolveVertex(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {
  return vec4f(corner(index), 0.0, 1.0);
}

@fragment
fn resolveFragment(@builtin(position) position: vec4f) -> @location(0) vec4f {
  let p = vec2i(position.xy);
  let last = vec2i(i32(scene.width) - 1, i32(scene.height) - 1);
  let m = textureLoad(frame, p, 0);
  let l = textureLoad(frame, max(p - vec2i(1, 0), vec2i(0)), 0);
  let r = textureLoad(frame, min(p + vec2i(1, 0), last), 0);
  let t = textureLoad(frame, max(p - vec2i(0, 1), vec2i(0)), 0);
  let b = textureLoad(frame, min(p + vec2i(0, 1), last), 0);
  let contrast = abs(l - r) + abs(t - b);
  let edge = max(contrast.a, dot(contrast.rgb, vec3f(0.299, 0.587, 0.114)));
  return mix(m, (l + r + t + b) * 0.25, 0.42 * smoothstep(0.09, 0.6, edge));
}
`;
}
