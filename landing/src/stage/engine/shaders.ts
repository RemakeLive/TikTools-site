export const material = {
  enamel: 0, metal: 1, rubber: 2, petal: 3, leaf: 4, glass: 5, screen: 6, label: 7,
} as const;

const shadowTap = (index: number | 'i'): string =>
  `sum += textureLod(u_shadowMap, vec3(at.xy + basis * DISK[${index}], at.z), 0.);`;

// Bake the Vogel disk once when building each program. Rotating all samples
// with a single sin/cos pair preserves the noise pattern without per-tap trig.
const shadowLookup = (taps: number, fixedDisk = false): string => /* glsl */`
  const vec2 DISK[TAPS] = vec2[TAPS](
    ${Array.from({ length: taps }, (_, i) => {
      const radius = Math.sqrt((i + .5) / taps);
      const angle = i * 2.39996323;
      return `vec2(${(radius * Math.cos(angle)).toFixed(8)}, ${(radius * Math.sin(angle)).toFixed(8)})`;
    }).join(',\n    ')}
  );
  float lit(vec3 at, float spread) {
    if (any(lessThan(at, vec3(0.))) || any(greaterThan(at, vec3(1.)))) return 1.;
    float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
    vec2 axis = vec2(cos(turn), sin(turn)) * spread;
    mat2 basis = mat2(axis, vec2(-axis.y, axis.x));
    float sum = 0.;
    ${fixedDisk ? Array.from({ length: taps }, (_, i) => shadowTap(i)).join('\n    ')
    : `for (int i = 0; i < TAPS; i++) {
      ${shadowTap('i')}
    }`}
    return sum / float(TAPS);
  }
`;

const materialVertex = (layers = 0) => /* glsl */`#version 300 es
  layout(location = 0) in vec3 a_position;
  layout(location = 1) in vec2 a_surface;
  layout(location = 2) in vec3 a_normal;
  layout(location = 3) in vec3 a_color;
  layout(location = 4) in vec4 i_x;
  layout(location = 5) in vec4 i_y;
  layout(location = 6) in vec4 i_z;
  layout(location = 7) in vec4 i_tint;
  uniform mat4 u_viewProjection;
  uniform mat4 u_light;
  uniform vec3 u_min;
  uniform vec3 u_size;
  uniform vec4 u_across;
  uniform vec4 u_upward;
  uniform float u_lift;
  out vec3 v_world;
  out vec3 v_normal;
  out vec3 v_base;
  out vec3 v_shadow;
  out vec2 v_picture;
  out float v_open;
  out float v_glow;
  flat out int v_material;${layers ? `
  uniform bool u_layered;
  uniform int u_layers[${layers}];
  flat out int v_label;` : ''}
  void main() {
    vec4 local = vec4(a_position * u_size + u_min, 1.);
    v_world = vec3(dot(i_x, local), dot(i_y, local), dot(i_z, local));
    v_normal = normalize(vec3(
      dot(cross(i_y.xyz, i_z.xyz), a_normal),
      dot(cross(i_z.xyz, i_x.xyz), a_normal),
      dot(cross(i_x.xyz, i_y.xyz), a_normal)
    ));
    v_base = pow(a_color, vec3(2.2)) * i_tint.rgb;
    v_glow = i_tint.a;
    v_open = a_surface.y / 252.;
    v_material = int(a_surface.x);${layers ? '\n    v_label = u_layered ? u_layers[gl_InstanceID] : 0;' : ''}
    v_picture = vec2(dot(u_across, local), dot(u_upward, local));
    v_shadow = (u_light * vec4(v_world + v_normal * u_lift, 1.)).xyz * .5 + .5;
    gl_Position = u_viewProjection * vec4(v_world, 1.);
  }
`;

export const solidVertex = materialVertex();
export const labelVertex = (layers: number) => materialVertex(layers);

const originalStudio = /* glsl */`  float softbox(vec3 d, vec3 light, vec3 side, vec2 extent, float blur) {
    float facing = dot(d, light);
    vec2 p = vec2(dot(d, side), dot(d, cross(light, side))) / max(facing, .001);
    vec2 edge = (1. - smoothstep(extent - blur, extent + blur, abs(p)));
    return edge.x * edge.y * smoothstep(0., .25, facing);
  }

  vec3 studio(vec3 d, float rough, float key) {
    float blur = .02 + rough * rough * 1.7;
    float dim = 1. / (1. + rough * rough * 2.6);
    float horizon = .1 + rough;
    vec3 light = mix(below, u_sky, smoothstep(-horizon, horizon * 1.15, d.y));
    light *= 1. - .42 * (1. - rough) * exp(-22. * d.y * d.y);
    light += u_keyColor * u_boxes.x * dim * key * softbox(d, u_key, u_keySide, vec2(.52, .4), blur);
    light += vec3(1., .97, .94) * u_boxes.y * dim * softbox(d, vec3(-.916, .275, .293), vec3(0., .729, -.684), vec2(.85, .13), blur);
    light += vec3(.9, .97, 1.) * u_boxes.z * dim * softbox(d, vec3(.744, .33, -.581), vec3(0., .87, .493), vec2(.8, .2), blur);
    return light;
  }

`;

interface BoxProjection {
  studio: string;
  directSurface: string;
}

// Use exactly the same received light and specular lobe for every material.
// The optional plain program needs these terms while the TV is lit, but no
// texture, scanline, transmission or glass code.
const lanternLighting = /* glsl */`
    vec3 toLantern = (u_lantern - v_world) / u_lanternReach;
    float near = 1. / (1. + 3. * dot(toLantern, toLantern));
    vec3 lantern = u_lanternColor * near * near * v_open;
    received += lantern * clamp(dot(normal, normalize(toLantern)) * .7 + .3, 0., 1.);
    vec3 color = base * (1. - surface.y) * received;
    color += lantern * (surface.y * base + .05) * pow(max(dot(mirrored, normalize(toLantern)), 0.), 24.) * 3.;`;

export interface FragmentOptions {
  layers?: number;
  fixedDisk?: boolean;
  lantern?: boolean;
  boxes?: BoxProjection;
}

const plainLantern = /* glsl */`
  uniform bool u_lanternOn;
  vec3 withLantern(vec3 normal, vec3 mirrored, vec4 surface, vec3 base, vec3 received) {${lanternLighting}
    return color;
  }
`;

export const solidFragment = (taps: number, plain = false, seed = false, { boxes, lantern, fixedDisk, layers }: FragmentOptions = {}): string => /* glsl */`#version 300 es
  ${plain ? '#define PLAIN' : ''}
  precision highp float;
  precision highp int;
  precision highp sampler2DShadow;
  #define TAPS ${taps}
  in vec3 v_world;
  in vec3 v_normal;
  in vec3 v_base;
  in vec3 v_shadow;
  in vec2 v_picture;
  in float v_open;
  in float v_glow;
  flat in int v_material;
  uniform sampler2DShadow u_shadowMap;
  uniform highp sampler2D u_picture;${layers ? `
  uniform highp sampler2DArray u_labels;
  uniform bool u_layered;
  flat in int v_label;` : ''}
  uniform bool u_hasPicture;
  uniform vec4 u_pictureArea;
  uniform vec3 u_eye;
  uniform vec3 u_key;
  uniform vec3 u_keySide;
  uniform vec3 u_keyColor;
  uniform vec3 u_sky;
  uniform vec3 u_floor;
  uniform vec3 u_boxes;
  uniform vec3 u_lantern;
  uniform vec3 u_lanternColor;
  uniform float u_lanternReach;
  uniform float u_exposure;${seed ? '\n  uniform bool u_depthOnly;' : ''}
  uniform float u_softness;
  out vec4 o_color;

  // roughness, metalness, clear coat, translucency
  const vec4 SURFACES[8] = vec4[8](
    vec4(.38, 0., 1., 0.), vec4(.26, .74, .3, 0.), vec4(.62, 0., .12, 0.), vec4(.58, 0., .1, .62),
    vec4(.5, 0., .2, .4), vec4(.04, 0., 1., 0.), vec4(.2, 0., 1., 0.), vec4(.62, 0., .3, 0.)
  );
  ${shadowLookup(taps, fixedDisk)}
  vec3 below;

${boxes?.studio ?? originalStudio}  vec3 bounce(float open, vec3 albedo) {
    vec3 a = 2.0404 * albedo - .3324;
    vec3 b = -4.7951 * albedo + .6417;
    vec3 c = 2.7552 * albedo + .6903;
    return max(vec3(open), ((open * a + b) * open + c) * open);
  }

  vec3 develop(vec3 c) {
    c *= u_exposure;
    float low = min(c.r, min(c.g, c.b));
    c -= low < .08 ? low - 6.25 * low * low : .04;
    float peak = max(c.r, max(c.g, c.b));
    if (peak > .76) {
      float next = 1. - .0576 / (peak - .52);
      c = mix(c * next / peak, vec3(next), 1. - 1. / (.15 * (peak - next) + 1.));
    }
    return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  }

${plain && lantern ? plainLantern : ''}  void main() {${seed ? '\n    if (u_depthOnly) { o_color = vec4(0.); return; }' : ''}
    ${boxes && plain ? boxes.directSurface : 'vec4 surface = SURFACES[v_material];'}
    below = mix(u_floor, vec3(dot(u_floor, vec3(.34, .46, .2))), surface.y * .75);
    vec3 normal = normalize(v_normal);
    vec3 toEye = normalize(u_eye - v_world);
    float facing = clamp(dot(normal, toEye), 0., 1.);
    vec3 mirrored = reflect(-toEye, normal);
    float edge = pow(1. - facing, 5.);
    float key = lit(v_shadow, u_softness);
    vec3 base = v_base;${boxes ? ' Boxes reflected = projectBoxes(mirrored);' : ''}
#ifndef PLAIN
    vec2 picture = clamp(v_picture, 0., 1.);
    // The picture flag is uniform across the draw, so implicit texture
    // derivatives remain valid. The untextured draw uses the old blank value.
    vec4 ink = ${layers ? 'u_layered ? texture(u_labels, vec3(picture, float(v_label))) : ' : ''}u_hasPicture ? texture(u_picture, u_pictureArea.xy + picture * u_pictureArea.zw) : vec4(0.);
    // Fade the scan lines before they alias. Keep derivatives in uniform flow.
    float scanWidth = u_hasPicture ? fwidth(picture.y) * 58. : 0.;
    if (v_material == 7) base = mix(base, pow(ink.rgb, vec3(2.2)), ink.a);

    // Glass and the television overwrite the entire shaded color. Evaluate
    // only the glossy term they actually use, with the same material/shadow.
    if (v_material == 5 || v_material == 6) {
      vec3 glossy = studio(${boxes ? 'reflected, mirrored.y' : 'mirrored'}, .06, key);
      vec3 color;
      float cover = 1.;
      if (v_material == 5) {
        color = glossy * (.05 + .95 * edge) + vec3(.05 * edge);
        cover = clamp(.05 + .5 * edge + max(color.r, max(color.g, color.b)) * .55, 0., 1.);
      } else {
        vec2 centered = picture * 2. - 1.;
        float contrast = 1. - smoothstep(.25, .5, scanWidth);
        vec3 glass = pow(ink.rgb, vec3(2.2)) * (.82 + contrast * .18 * cos(picture.y * 6.2831853 * 58.));
        glass *= (1. - smoothstep(.55, 1.5, length(centered * centered)));
        color = glass * (.012 + v_glow) + glossy * (.05 + .95 * edge) * .8;
      }
      o_color = vec4(develop(color) * cover, cover);
      return;
    }
#endif
    float sheen = clamp(pow(facing + v_open, ${boxes && plain ? 'sheenExponent' : 'exp2(-16. * surface.x - 1.)'}) - 1. + v_open, 0., 1.);
    float toKey = dot(normal, u_key);
    float wrap = surface.w * .45;
    vec3 around = studio(${boxes ? 'projectBoxes(normal), normal.y' : 'normal'}, 1., key);
    vec3 glossy = studio(${boxes ? 'reflected, mirrored.y' : 'mirrored'}, .06, key);

    vec3 received = around * bounce(v_open, base)
      + u_keyColor * max((toKey + wrap) / (1. + wrap), 0.) * mix(key, 1., wrap * .35) * mix(1., v_open, .35);
#ifdef PLAIN
    vec3 color = ${plain && lantern ? 'u_lanternOn ? withLantern(normal, mirrored, surface, base, received) : ' : ''}base * (1. - surface.y) * received;
#else${lanternLighting}
    color += base * sqrt(base) * u_keyColor * max(-toKey, 0.) * surface.w * v_open;
    color += (base * .5 + .08) * surface.w * pow(1. - facing, 3.) * around * v_open;
#endif
    vec3 tint = mix(vec3(.04), base, surface.y);
    vec3 fresnel = tint + (max(vec3(1. - surface.x), tint) - tint) * edge;
    color += studio(${boxes ? 'reflected, mirrored.y' : 'mirrored'}, surface.x, key) * fresnel * sheen;
    float coat = (.04 + .96 * edge) * surface.z;
    color = color * (1. - coat * .7) + glossy * coat * sheen;
    color += base * v_glow;
    o_color = vec4(develop(color), 1.);
  }
`;

// The shadow pass only needs world-space position; no varying, normal,
// color, picture, or material computations are needed by depthFragment.
export const depthVertex = /* glsl */`#version 300 es
  layout(location = 0) in vec3 a_position;
  layout(location = 4) in vec4 i_x;
  layout(location = 5) in vec4 i_y;
  layout(location = 6) in vec4 i_z;
  uniform mat4 u_viewProjection;
  uniform vec3 u_min;
  uniform vec3 u_size;
  void main() {
    vec4 local = vec4(a_position * u_size + u_min, 1.);
    vec3 world = vec3(dot(i_x, local), dot(i_y, local), dot(i_z, local));
    gl_Position = u_viewProjection * vec4(world, 1.);
  }
`;

export const depthFragment = /* glsl */`#version 300 es
  precision mediump float;
  void main() {}
`;

export const groundVertex = /* glsl */`#version 300 es
  layout(location = 0) in vec2 a_corner;
  uniform mat4 u_viewProjection;
  uniform mat4 u_light;
  uniform vec4 u_plane;
  out vec2 v_corner;
  out vec2 v_place;
  out vec3 v_shadow;
  void main() {
    vec4 world = vec4(u_plane.x + a_corner.x * u_plane.w, u_plane.y, u_plane.z + a_corner.y * u_plane.w, 1.);
    v_corner = a_corner;
    v_place = world.xz;
    v_shadow = (u_light * world).xyz * .5 + .5;
    gl_Position = u_viewProjection * world;
  }
`;

export const groundFragment = (taps: number): string => /* glsl */`#version 300 es
  precision highp float;
  precision highp sampler2DShadow;
  #define TAPS ${taps}
  in vec2 v_corner;
  in vec2 v_place;
  in vec3 v_shadow;
  uniform sampler2DShadow u_shadowMap;
  uniform vec4 u_shade;
  uniform vec4 u_foot;
  uniform float u_softness;
  uniform float u_depth;
  out vec4 o_color;
  ${shadowLookup(taps)}
  void main() {
    float dark = 1. - lit(v_shadow, u_softness * 1.6);
    if (u_foot.z > 0.) {
      vec2 d = max(abs(v_place) - u_foot.xy, 0.);
      dark = 1. - (1. - dark) * (1. - u_foot.w * exp(-dot(d, d) / (u_foot.z * u_foot.z)));
    }
    float cover = dark * u_shade.a * (1. - smoothstep(.4, 1., length(v_corner))) * (1. - smoothstep(u_depth * .6, u_depth, abs(v_place.y)));
    o_color = vec4(pow(u_shade.rgb, vec3(1. / 2.2)) * cover, cover);
  }
`;

// Include alpha in the contrast test so silhouettes over the transparent
// backdrop receive the same treatment as internal edges. Clamp to this shot,
// since several viewports share the same (possibly larger) backing texture.
export const resolveVertex = /* glsl */`#version 300 es
  layout(location = 0) in vec2 a_corner;
  void main() { gl_Position = vec4(a_corner, 0., 1.); }
`;

export const resolveFragment = /* glsl */`#version 300 es
  precision highp float;
  uniform highp sampler2D u_frame;
  uniform ivec2 u_last;
  out vec4 o_color;
  void main() {
    ivec2 p = ivec2(gl_FragCoord.xy);
    vec4 m = texelFetch(u_frame, p, 0);
    vec4 l = texelFetch(u_frame, max(p - ivec2(1, 0), ivec2(0)), 0);
    vec4 r = texelFetch(u_frame, min(p + ivec2(1, 0), u_last), 0);
    vec4 t = texelFetch(u_frame, min(p + ivec2(0, 1), u_last), 0);
    vec4 b = texelFetch(u_frame, max(p - ivec2(0, 1), ivec2(0)), 0);
    vec4 contrast = abs(l - r) + abs(t - b);
    float edge = max(contrast.a, dot(contrast.rgb, vec3(.299, .587, .114)));
    o_color = mix(m, (l + r + t + b) * .25, .42 * smoothstep(.09, .6, edge));
  }
`;
