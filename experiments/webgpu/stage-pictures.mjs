export function createPictures(device, pipeline) {
  const { RENDER_ATTACHMENT, COPY_DST, TEXTURE_BINDING } = GPUTextureUsage;
  const linear = { minFilter: 'linear', magFilter: 'linear' };
  const mipSampler = device.createSampler(linear);
  const sampler = device.createSampler({ ...linear, mipmapFilter: 'linear', maxAnisotropy: 8 });
  const textures = new Set();
  let bytes = 0;

  function allocate(width, height, handle = {}) {
    const mipLevelCount = 1 + Math.floor(Math.log2(Math.max(width, height)));
    const texture = device.createTexture({
      size: [width, height], format: 'rgba8unorm', mipLevelCount,
      usage: RENDER_ATTACHMENT | COPY_DST | TEXTURE_BINDING,
    });
    let size = width * height * 4;
    const levels = [];
    const view = baseMipLevel => texture.createView({ baseMipLevel, mipLevelCount: 1 });
    for (let level = 1; level < mipLevelCount; level++) {
      size += Math.max(1, width >> level) * Math.max(1, height >> level) * 4;
      levels.push({
        view: view(level),
        group: device.createBindGroup({ layout: pipeline.getBindGroupLayout(0), entries: [
          { binding: 0, resource: view(level - 1) }, { binding: 1, resource: mipSampler },
        ] }),
      });
    }
    Object.assign(handle, { texture, view: texture.createView(), levels, size, buffer: undefined, group: undefined });
    textures.add(handle);
    bytes += size;
    return handle;
  }

  function remove(handle) {
    if (!textures.delete(handle)) return;
    bytes -= handle.size;
    handle.texture.destroy();
  }

  function picture(source, previous) {
    const { width, height, data } = source;
    if (previous && !textures.has(previous)) throw Error('Unknown picture');
    if (!width || !height || (data && data.byteLength !== width * height * 4)) throw Error('Invalid picture');
    if (previous && (previous.texture.width !== width || previous.texture.height !== height)) {
      remove(previous);
      allocate(width, height, previous);
    }
    const handle = previous ?? allocate(width, height);
    const { texture, levels } = handle;
    if (data) {
      // Fixtures and ImageData supply straight RGBA, top row first. Match GL's
      // UNPACK_FLIP_Y_WEBGL for the original UVs, including atlas offsets.
      const stride = width * 4;
      const flipped = new Uint8Array(data.byteLength);
      for (let y = 0; y < height; y++) {
        flipped.set(data.subarray(y * stride, (y + 1) * stride), (height - 1 - y) * stride);
      }
      device.queue.writeTexture({ texture }, flipped, { bytesPerRow: stride }, [width, height]);
    } else {
      device.queue.copyExternalImageToTexture({ source, flipY: true }, { texture }, [width, height]);
    }
    if (levels.length) {
      const encoder = device.createCommandEncoder();
      for (const { view, group } of levels) {
        const pass = encoder.beginRenderPass({
          colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }],
        });
        pass.setPipeline(pipeline);
        pass.setBindGroup(0, group);
        pass.draw(3);
        pass.end();
      }
      device.queue.submit([encoder.finish()]);
    }
    return handle;
  }

  return {
    picture, remove, sampler,
    blank: allocate(1, 1),
    has: handle => textures.has(handle),
    get bytes() { return bytes; },
    dispose() { for (const handle of textures) remove(handle); },
  };
}
