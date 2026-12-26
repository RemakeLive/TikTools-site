import { VERTEX_BYTES } from '@stage/engine/models.ts';
import { stageWGSL } from './stage-wgsl.mjs';
import { motionPipeline } from './stage-motion.mjs';

export const SCENE_BYTES = 84 * 4;
export const MESH_BYTES = 20 * 4;

// Same 16-byte packed vertices as WebGL. The fourth uint16 holds material
// and ambient occlusion. Instance attributes are the four original vec4s.
const buffers = [
  { arrayStride: VERTEX_BYTES, attributes: [
    { shaderLocation: 0, offset: 0, format: 'uint16x4' },
    { shaderLocation: 1, offset: 8, format: 'snorm8x4' },
    { shaderLocation: 2, offset: 12, format: 'unorm8x4' },
  ] },
  { arrayStride: 64, stepMode: 'instance', attributes: [0, 1, 2, 3].map(i =>
    ({ shaderLocation: 4 + i, offset: 16 * i, format: 'float32x4' })) },
];
const triangles = { topology: 'triangle-list', cullMode: 'back' };
const quad = { topology: 'triangle-strip' };
const depth = { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' };
const component = { srcFactor: 'one', dstFactor: 'one-minus-src-alpha' };
const over = { color: component, alpha: component };

export async function createPipelines(device, { format, taps, lightweight, multisampled }) {
  const module = device.createShaderModule({ code: stageWGSL(taps) });
  const errors = (await module.getCompilationInfo()).messages.filter(m => m.type === 'error');
  if (errors.length) throw Error(errors.map(m => m.message).join('\n'));
  const { VERTEX, FRAGMENT } = GPUShaderStage;
  const scene = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: VERTEX | FRAGMENT, buffer: { minBindingSize: SCENE_BYTES } },
  ] });
  const mesh = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: VERTEX | FRAGMENT, buffer: { minBindingSize: MESH_BYTES, hasDynamicOffset: true } },
    { binding: 1, visibility: FRAGMENT, texture: {} },
    { binding: 2, visibility: FRAGMENT, sampler: {} },
  ] });
  const shadow = device.createBindGroupLayout({ entries: [
    { binding: 0, visibility: FRAGMENT, texture: { sampleType: 'depth' } },
    { binding: 1, visibility: FRAGMENT, sampler: { type: 'comparison' } },
  ] });
  const layout = device.createPipelineLayout({ bindGroupLayouts: [scene, mesh, shadow] });
  const compile = desc => device.createRenderPipelineAsync(desc);
  const build = async count => {
    const pipeline = (entryPoint, blend, ground = false) => compile({
      layout,
      vertex: ground ? { module, entryPoint: 'groundVertex' } : { module, entryPoint: 'solidVertex', buffers },
      fragment: { module, entryPoint, targets: [{ format, blend }] },
      primitive: ground ? quad : triangles,
      depthStencil: { ...depth, depthWriteEnabled: !blend },
      multisample: { count },
    });
    const [solid, plain, glass, ground] = await Promise.all([
      pipeline('solidFragment'), pipeline('plainFragment'), pipeline('solidFragment', over), pipeline('groundFragment', over, true),
    ]);
    return { solid, plain, glass, ground };
  };
  const [caster, resolve, single, multi, motion, mip] = await Promise.all([
    compile({
      layout: device.createPipelineLayout({ bindGroupLayouts: [scene, mesh] }),
      vertex: { module, entryPoint: 'depthVertex', buffers },
      primitive: triangles,
      depthStencil: { ...depth, depthBias: 3, depthBiasSlopeScale: 1.6 },
    }),
    lightweight && compile({
      layout: 'auto',
      vertex: { module, entryPoint: 'resolveVertex' },
      fragment: { module, entryPoint: 'resolveFragment', targets: [{ format }] },
      primitive: quad,
    }),
    (lightweight || !multisampled) && build(1),
    multisampled && build(4),
    motionPipeline(device),
    mipPipeline(device),
  ]);
  return { scene, mesh, shadow, caster, resolve, single, multi, motion, mip };
}

// WebGPU has no generateMipmap. Sample each completed level once per next-level
// texel. Limit each view to its own subresource so reads never alias writes.
function mipPipeline(device) {
  const module = device.createShaderModule({ code: /* wgsl */ `
    @group(0) @binding(0) var image: texture_2d<f32>;
    @group(0) @binding(1) var bilinear: sampler;
    struct Vertex {
      @builtin(position) clip: vec4f,
      @location(0) uv: vec2f,
    }
    @vertex fn vertex(@builtin(vertex_index) i: u32) -> Vertex {
      let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
      return Vertex(vec4f(uv * vec2f(2.0, -2.0) + vec2f(-1.0, 1.0), 0.0, 1.0), uv);
    }
    @fragment fn fragment(v: Vertex) -> @location(0) vec4f {
      return textureSampleLevel(image, bilinear, v.uv, 0.0);
    }
  ` });
  return device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module, entryPoint: 'vertex' },
    fragment: { module, entryPoint: 'fragment', targets: [{ format: 'rgba8unorm' }] },
  });
}
