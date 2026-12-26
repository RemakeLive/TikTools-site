import { seedGrid } from '../../scripts/engine-bench/grid.mjs';
import { POSITION_STEPS, VERTEX_BYTES } from '@stage/engine/models.ts';
import code from './grid.wgsl' with { type: 'text' };

function initialState(mesh, config) {
  const { min, size } = mesh;
  const data = new Float32Array(config.count * 8);
  const { step, scale, aspect } = seedGrid(mesh, config, (i, x, y, phase, amplitude, r, g, b) => {
    const j = 8 * i;
    data[j] = x;
    data[j + 1] = y;
    data[j + 2] = phase;
    data[j + 3] = amplitude;
    data[j + 4] = r;
    data[j + 5] = g;
    data[j + 6] = b;
  });
  const params = new Float32Array([
    0, step, scale, aspect,
    min.x + size.x / 2, min.y + size.y / 2, min.z + size.z / 2, POSITION_STEPS,
    size.x, size.y, size.z, Math.hypot(size.x, size.y, size.z) * scale / 2,
  ]);
  return { data, params };
}

export async function createGrid(device, pack, config, format) {
  const mesh = pack.meshes.get('cartridge_label');
  const { count, width, height } = config;
  const { data, params } = initialState(mesh, config);
  const module = device.createShaderModule({ code });
  const errors = (await module.getCompilationInfo()).messages.filter(m => m.type === 'error');
  if (errors.length) throw Error(errors.map(m => m.message).join('\n'));
  const compute = await device.createComputePipelineAsync({
    layout: 'auto', compute: { module, entryPoint: 'update' },
  });
  const render = await device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module, entryPoint: 'project', buffers: [
      { arrayStride: VERTEX_BYTES, attributes: [
        { shaderLocation: 0, offset: 0, format: 'uint16x4' },
        { shaderLocation: 1, offset: 8, format: 'snorm8x4' },
        { shaderLocation: 2, offset: 12, format: 'unorm8x4' },
      ] },
      { arrayStride: 64, stepMode: 'instance', attributes: [0, 1, 2, 3].map(i =>
        ({ shaderLocation: i + 3, offset: i * 16, format: 'float32x4' })) },
    ] },
    fragment: { module, entryPoint: 'shade', targets: [{ format }] },
    depthStencil: { format: 'depth24plus', depthWriteEnabled: true, depthCompare: 'less' },
  });
  const depth = device.createTexture({
    size: [width, height], format: 'depth24plus', usage: GPUTextureUsage.RENDER_ATTACHMENT,
  });
  const depthView = depth.createView();
  const { COPY_DST, COPY_SRC, INDEX, VERTEX, STORAGE, INDIRECT, UNIFORM } = GPUBufferUsage;
  function upload(source, usage) {
    const buf = device.createBuffer({ size: source.byteLength, usage: usage | COPY_DST });
    device.queue.writeBuffer(buf, 0, source);
    return buf;
  }
  const vertices = upload(pack.vertices, VERTEX);
  const indices = upload(pack.indices, INDEX);
  const uniforms = upload(params, UNIFORM);
  const seeds = upload(data, STORAGE);
  const instances = device.createBuffer({ size: count * 64, usage: STORAGE | VERTEX | COPY_SRC });
  const args = upload(new Uint32Array([mesh.count, 0, mesh.first, 0, 0]), STORAGE | INDIRECT | COPY_SRC);
  const group = (pipeline, ...buffers) => device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: buffers.map((buffer, binding) => ({ binding, resource: { buffer } })),
  });
  const update = group(compute, uniforms, seeds, instances, args);
  const camera = group(render, uniforms);
  const buffers = [vertices, indices, uniforms, seeds, instances, args];

  return {
    args, instances,
    bufferBytes: buffers.reduce((sum, b) => sum + b.size, 0),
    encode(encoder, target, frame) {
      params[0] = frame;
      device.queue.writeBuffer(uniforms, 0, params, 0, 1);
      encoder.clearBuffer(args, 4, 4);
      const simulation = encoder.beginComputePass();
      simulation.setPipeline(compute);
      simulation.setBindGroup(0, update);
      simulation.dispatchWorkgroups(Math.ceil(count / 64));
      simulation.end();
      const pass = encoder.beginRenderPass({
        colorAttachments: [{ view: target.createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }],
        depthStencilAttachment: { view: depthView, depthLoadOp: 'clear', depthStoreOp: 'discard', depthClearValue: 1 },
      });
      pass.setPipeline(render);
      pass.setBindGroup(0, camera);
      pass.setVertexBuffer(0, vertices);
      pass.setVertexBuffer(1, instances);
      pass.setIndexBuffer(indices, 'uint32');
      pass.drawIndexedIndirect(args, 0);
      pass.end();
    },
    destroy() {
      for (const buffer of buffers) buffer.destroy();
      depth.destroy();
    },
  };
}
