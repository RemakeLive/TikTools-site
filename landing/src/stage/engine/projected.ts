import { solidFragment } from './shaders.ts';

// A reflection direction is shared by the clear coat and the rough material.
// Project it into all three softboxes once. Each lane is one of key, left and
// right, in the original summation order. No power, shadow or precision cuts.
const projectedStudio = /* glsl */`
  struct Boxes {
    vec3 x;
    vec3 y;
    vec3 facing;
    float horizon;
  };

  Boxes projectBoxes(vec3 d) {
    const vec3 left = vec3(-.916, .275, .293);
    const vec3 leftSide = vec3(0., .729, -.684);
    const vec3 right = vec3(.744, .33, -.581);
    const vec3 rightSide = vec3(0., .87, .493);
    vec3 facing = vec3(dot(d, u_key), dot(d, left), dot(d, right));
    vec3 denom = max(facing, .001);
    vec3 x = vec3(dot(d, u_keySide), dot(d, leftSide), dot(d, rightSide));
    vec3 y = vec3(dot(d, cross(u_key, u_keySide)), dot(d, cross(left, leftSide)), dot(d, cross(right, rightSide)));
    return Boxes(abs(x / denom), abs(y / denom), smoothstep(0., .25, facing), exp(-22. * d.y * d.y));
  }

  vec3 studio(Boxes boxes, float dy, float rough, float key) {
    float blur = .02 + rough * rough * 1.7;
    float dim = 1. / (1. + rough * rough * 2.6);
    float horizon = .1 + rough;
    const vec3 widths = vec3(.52, .85, .8);
    const vec3 heights = vec3(.4, .13, .2);
    vec3 horizontal = 1. - smoothstep(widths - blur, widths + blur, boxes.x);
    vec3 vertical = 1. - smoothstep(heights - blur, heights + blur, boxes.y);
    vec3 masks = horizontal * vertical * boxes.facing;
    vec3 light = mix(below, u_sky, smoothstep(-horizon, horizon * 1.15, dy));
    light *= 1. - .42 * (1. - rough) * boxes.horizon;
    light += u_keyColor * u_boxes.x * dim * key * masks.x;
    light += vec3(1., .97, .94) * u_boxes.y * dim * masks.y;
    light += vec3(.9, .97, 1.) * u_boxes.z * dim * masks.z;
    return light;
  }

`;

// plainSurface admits enamel, metal, rubber and labels without a picture.
// Constant indices let the compiler fold each of the three sheen exponents.
const directSurface = /* glsl */`
    vec4 surface = v_material == 0 ? SURFACES[0] : v_material == 1 ? SURFACES[1]
      : v_material == 2 ? SURFACES[2] : SURFACES[7];
    float sheenExponent = v_material == 0 ? exp2(-16. * SURFACES[0].x - 1.)
      : v_material == 1 ? exp2(-16. * SURFACES[1].x - 1.) : exp2(-16. * SURFACES[2].x - 1.);
`;

// The experiment leaves the baseline GLSL intact and shares its PCF, material
// table, TV, glass, lantern, tone mapping and blending logic. Check the source
// boundaries at program construction so edits cannot silently skip a variant.
export function projectedFragment(taps: number, plain = false): string {
  const source = solidFragment(taps, plain);
  const begin = source.indexOf('  float softbox(');
  const end = source.indexOf('  vec3 bounce(');
  if (begin < 0 || end <= begin) throw new Error('Missing studio lighting functions');
  let shader = source.slice(0, begin) + projectedStudio + source.slice(end);
  function replace(before: string, after: string): void {
    if (!shader.includes(before)) throw new Error(`Missing shader expression: ${before}`);
    shader = shader.replaceAll(before, after);
  }
  replace('vec3 base = v_base;', 'vec3 base = v_base; Boxes reflected = projectBoxes(mirrored);');
  replace('studio(mirrored,', 'studio(reflected, mirrored.y,');
  replace('studio(normal,', 'studio(projectBoxes(normal), normal.y,');
  if (plain) {
    replace('vec4 surface = SURFACES[v_material];', directSurface);
    replace('exp2(-16. * surface.x - 1.)', 'sheenExponent');
  }
  return shader;
}
