// Optional pass-level GPU timestamps. Reuse the query set in queue order and
// drop samples instead of blocking rendering if all readback slots are in use.
export function createTimer(device) {
  if (!device.features.has('timestamp-query')) return;
  const { QUERY_RESOLVE, COPY_SRC, COPY_DST, MAP_READ } = GPUBufferUsage;
  const queries = device.createQuerySet({ type: 'timestamp', count: 8 });
  const size = queries.count * 8;
  const resolved = device.createBuffer({ size, usage: QUERY_RESOLVE | COPY_SRC });
  const free = Array.from({ length: 4 }, () => device.createBuffer({ size, usage: COPY_DST | MAP_READ }));
  const pending = new Set();
  const samples = [];
  let disposed = false;
  let failed;
  return {
    start(frame) {
      const read = free.pop();
      if (!read) return;
      const passes = [];
      return {
        writes(name) {
          const i = passes.length * 2;
          passes.push(name);
          return { querySet: queries, beginningOfPassWriteIndex: i, endOfPassWriteIndex: i + 1 };
        },
        resolve(encoder) {
          encoder.resolveQuerySet(queries, 0, passes.length * 2, resolved, 0);
          encoder.copyBufferToBuffer(resolved, 0, read, 0, passes.length * 16);
        },
        collect() {
          const task = read.mapAsync(GPUMapMode.READ).then(() => {
            const times = new BigUint64Array(read.getMappedRange());
            const sample = { frame, compute: 0, shadow: 0, color: 0, resolve: 0 };
            for (let i = 0; i < passes.length; i++) {
              sample[passes[i]] = Number(times[2 * i + 1] - times[2 * i]) / 1e6;
            }
            sample.total = Number(times[passes.length * 2 - 1] - times[0]) / 1e6;
            if (!disposed) samples.push(sample);
            read.unmap();
          }).catch(error => { failed = error; }).finally(() => {
            if (disposed || failed) read.destroy();
            else free.push(read);
            pending.delete(task);
          });
          pending.add(task);
        },
      };
    },
    async drain() {
      await Promise.all(pending);
      if (failed) throw failed;
      return samples.splice(0).sort((a, b) => a.frame - b.frame);
    },
    dispose() {
      disposed = true;
      queries.destroy();
      resolved.destroy();
      for (const read of free) read.destroy();
    },
  };
}

// Read before returning control to the browser. A presented canvas swapchain
// texture expires, whereas a headless texture stays alive until resize/dispose.
export async function readPixels(device, texture) {
  const { width, height, format } = texture;
  const pitch = Math.ceil(width * 4 / 256) * 256;
  const buffer = device.createBuffer({
    size: pitch * height, usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });
  try {
    const encoder = device.createCommandEncoder();
    encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: pitch }, [width, height]);
    device.queue.submit([encoder.finish()]);
    await buffer.mapAsync(GPUMapMode.READ);
    const bytes = new Uint8Array(buffer.getMappedRange());
    const pixels = new Uint8Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      pixels.set(bytes.subarray(y * pitch, y * pitch + width * 4), y * width * 4);
    }
    if (format === 'bgra8unorm') {
      for (let i = 0; i < pixels.length; i += 4) {
        const red = pixels[i + 2];
        pixels[i + 2] = pixels[i];
        pixels[i] = red;
      }
    }
    return pixels;
  } finally {
    buffer.destroy();
  }
}
