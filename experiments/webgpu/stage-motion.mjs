import { seedGrid } from '../../scripts/engine-bench/grid.mjs';
import code from './stage-motion.wgsl' with { type: 'text' };

export function motionPipeline(device) {
  const module = device.createShaderModule({ code });
  return device.createComputePipelineAsync({ layout: 'auto', compute: { module, entryPoint: 'advance' } });
}

export function createMotion(device, pipeline, scene, pack, config, release) {
  const mesh = pack.meshes.get('cartridge_label');
  const { count } = config;
  const { min, size } = mesh;
  const { COPY_DST, COPY_SRC, VERTEX, STORAGE, INDIRECT, UNIFORM, MAP_READ } = GPUBufferUsage;
  if (!Number.isSafeInteger(count) || count < 1 ||
      count * 128 > Math.min(device.limits.maxStorageBufferBindingSize, device.limits.maxBufferSize) ||
      Math.ceil(count / 64) > device.limits.maxComputeWorkgroupsPerDimension) {
    throw RangeError('Grid outside device limits');
  }

  const seeds = new Float32Array(count * 8);
  const { step, scale } = seedGrid(mesh, config, (i, x, y, phase, amplitude, r, g, b) => {
    const offset = i * 8;
    seeds[offset] = x; seeds[offset + 1] = y;
    seeds[offset + 2] = phase; seeds[offset + 3] = amplitude;
    seeds[offset + 4] = r; seeds[offset + 5] = g; seeds[offset + 6] = b;
  });
  const params = new Float32Array([
    0, step, scale, 0, min.x + size.x / 2, min.y + size.y / 2, min.z + size.z / 2, 0,
    size.x / 2, size.y / 2, size.z / 2, 0,
  ]);
  const args = [mesh.count, 0, mesh.first, 0, 0];
  function upload(data, usage) {
    const buffer = device.createBuffer({ size: data.byteLength, usage: usage | COPY_DST });
    device.queue.writeBuffer(buffer, 0, data);
    return buffer;
  }
  const uniforms = upload(params, UNIFORM);
  const initial = upload(seeds, STORAGE);
  const instances = device.createBuffer({ size: count * 128, usage: STORAGE | VERTEX });
  const commands = upload(new Uint32Array([...args, ...args]), STORAGE | INDIRECT | COPY_SRC);
  const buffers = [uniforms, initial, instances, commands];
  const group = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [scene, ...buffers].map((buffer, binding) => ({ binding, resource: { buffer } })),
  });
  const motion = {
    bufferBytes: buffers.reduce((sum, b) => sum + b.size, 0),
    at(frame) {
      return { pack, mesh, instances: [], motion, frame };
    },
    reset(encoder, frame) {
      params[0] = frame;
      device.queue.writeBuffer(uniforms, 0, params, 0, 1);
      encoder.clearBuffer(commands, 4, 4);
      encoder.clearBuffer(commands, 24, 4);
    },
    dispatch(pass) {
      pass.setBindGroup(0, group);
      pass.dispatchWorkgroups(Math.ceil(count / 64));
    },
    draw(pass, shadow) {
      pass.setVertexBuffer(1, instances, shadow ? count * 64 : 0, count * 64);
      pass.drawIndexedIndirect(commands, shadow ? 20 : 0);
    },
    // Only diagnostics request a GPU → host fence. Never called while drawing.
    async counts() {
      const read = device.createBuffer({ size: commands.size, usage: MAP_READ | COPY_DST });
      try {
        const encoder = device.createCommandEncoder();
        encoder.copyBufferToBuffer(commands, 0, read, 0, commands.size);
        device.queue.submit([encoder.finish()]);
        await read.mapAsync(GPUMapMode.READ);
        const data = new Uint32Array(read.getMappedRange());
        return { count: data[1], shadowCount: data[6] };
      } finally {
        read.destroy();
      }
    },
    dispose() {
      if (release(motion)) for (const buffer of buffers) buffer.destroy();
    },
  };
  return motion;
}
