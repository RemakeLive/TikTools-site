import { decodePack } from '@stage/engine/models.ts';
import { grid } from '../../scripts/engine-bench/grid.mjs';
import { createGrid } from './grid.mjs';

// Read back the indirect arguments, compacted transforms and pixels only in this check.
// Atomic appends are unordered, so compare each row by the source ID in its last lane.
async function checkFrame(device, batch, target, reference, config, index) {
  const { width, height, count, mixed } = config;
  const pitch = Math.ceil(width * 4 / 256) * 256;
  const imageOffset = 256 + batch.instances.size;
  const read = device.createBuffer({
    size: imageOffset + height * pitch, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });
  try {
    const encoder = device.createCommandEncoder();
    batch.encode(encoder, target, index);
    encoder.copyBufferToBuffer(batch.args, 0, read, 0, batch.args.size);
    encoder.copyBufferToBuffer(batch.instances, 0, read, 256, batch.instances.size);
    encoder.copyTextureToBuffer({ texture: target }, { buffer: read, offset: imageOffset, bytesPerRow: pitch },
      [width, height]);
    device.queue.submit([encoder.finish()]);
    await read.mapAsync(GPUMapMode.READ);
    const bytes = read.getMappedRange();
    const [indices, visible, first, base, start] = new Uint32Array(bytes, 0, 5);
    const [{ mesh, packed }] = reference.frame(index).draws;
    if (indices !== mesh.count || first !== mesh.first || base || start ||
        visible !== (mixed ? count / 4 : count)) throw Error('Invalid indirect draw arguments');
    const instances = new Float32Array(bytes, 256, 16 * visible);
    const seen = new Uint8Array(count);
    let maxError = 0;
    for (let j = 0; j < instances.length; j += 16) {
      const id = instances[j + 15];
      if (!Number.isInteger(id) || id < 0 || id >= count || seen[id] || (mixed && id % 4)) {
        throw Error('Unexpected or duplicate instance ID ' + id);
      }
      seen[id] = 1;
      for (let k = 0; k < 15; k++) {
        maxError = Math.max(maxError, Math.abs(instances[j + k] - packed.data[id * 16 + k]));
      }
    }
    if (!(maxError <= 1e-4)) throw Error('Transform or tint mismatch: ' + maxError);
    const image = new Uint8Array(bytes, imageOffset);
    let litPixels = 0;
    for (let y = 0; y < height; y++) {
      for (let p = y * pitch; p < y * pitch + width * 4; p += 4) {
        if (image[p + 3] && (image[p] || image[p + 1] || image[p + 2])) litPixels++;
      }
    }
    if (!litPixels) throw Error('Empty color pass');
    return { index, visible, triangles: indices * visible / 3, maxError, litPixels };
  } finally {
    read.destroy();
  }
}

globalThis.runGrid = async (gpu, bytes, count, canvas) => {
  if (!gpu) return { available: false, reason: 'No WebGPU API' };
  const adapter = await gpu.requestAdapter();
  if (!adapter) return { available: false, reason: 'No adapter' };
  const { vendor, architecture, description, isFallbackAdapter } = adapter.info;
  const device = await adapter.requestDevice();
  const width = 544, height = 306;
  const format = canvas ? gpu.getPreferredCanvasFormat() : 'rgba8unorm';
  const usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC;
  const results = [];
  try {
    device.pushErrorScope('validation');
    const context = canvas?.getContext('webgpu');
    if (canvas && !context) throw Error('WebGPU canvas unavailable');
    context?.configure({ device, format, usage, alphaMode: 'premultiplied' });
    const texture = !context && device.createTexture({ size: [width, height], format, usage });
    const machine = decodePack(bytes);
    for (const mixed of [false, true]) {
      const config = { count, width, height, mixed, packed: true };
      const reference = grid({ machine }, config);
      const batch = await createGrid(device, machine, config, format);
      try {
        const frames = [];
        for (const index of [0, 17]) {
          const target = context ? context.getCurrentTexture() : texture;
          frames.push(await checkFrame(device, batch, target, reference, config, index));
        }
        results.push({ mixed, seed: reference.seed, bufferBytes: batch.bufferBytes, frames });
      } finally {
        batch.destroy();
      }
    }
    const error = await device.popErrorScope();
    if (error) throw Error(error.message);
    return { available: true, vendor, architecture, description, isFallbackAdapter, width, height, count, format, results };
  } finally {
    device.destroy();
  }
};
