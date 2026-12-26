import {
  add, cross, normalize, orthographic, product, through, times, vec, view,
} from '@stage/engine/math.ts';
import { POSITION_STEPS } from '@stage/engine/models.ts';
import { InstanceStream, plainSurface } from '@stage/engine/renderer.ts';
import { createTimer, readPixels } from './stage-diagnostics.mjs';
import { createMotion } from './stage-motion.mjs';
import { createPictures } from './stage-pictures.mjs';
import { createPipelines, MESH_BYTES, SCENE_BYTES } from './stage-pipelines.mjs';

const zero = vec();
const noFoot = [0, 0, 0, 0];
const full = [0, 0, 1, 1];

function vector(data, offset, v, w = 0) {
  data[offset] = v.x;
  data[offset + 1] = v.y;
  data[offset + 2] = v.z;
  data[offset + 3] = w;
}

// Offsets in floats, matching Scene and Mesh in stage-wgsl.mjs. Keep both
// matrices in GL clip space through culling. Only vertex shaders remap Z.
function setScene(data, { camera, focus, light, ground }, width, height, shadowSize) {
  const key = normalize(light.key);
  const reach = focus.radius * 2;
  const sun = product(
    orthographic(focus.radius, 1, reach * 2),
    view(add(focus.center, times(key, reach)), focus.center, Math.abs(key.y) > .98 ? vec(0, 0, 1) : vec(0, 1, 0)),
  );
  const eye = through(camera, width / height);
  data.set(eye);
  data.set(sun, 16);
  vector(data, 32, camera.eye, light.exposure);
  vector(data, 36, key, light.softness / reach);
  vector(data, 40, normalize(cross(vec(0, 1, 0), key)), focus.radius * 2.4 / shadowSize);
  vector(data, 44, light.keyColor, height);
  vector(data, 48, light.sky, width);
  vector(data, 52, light.floor);
  vector(data, 56, light.boxes);
  vector(data, 60, light.lantern?.at ?? zero, light.lantern?.reach ?? 1);
  const lamp = light.lantern?.color ?? zero;
  vector(data, 64, lamp);
  if (ground) {
    vector(data, 68, ground.center, ground.radius);
    data[69] = ground.y;
    vector(data, 72, ground.color, ground.strength);
    data.set(ground.foot ?? noFoot, 76);
    data[80] = ground.depth ?? 1e6;
  }
  return { eye, sun, direct: !lamp.x && !lamp.y && !lamp.z };
}

function setMesh(data, offset, { mesh, picture }) {
  vector(data, offset, mesh.min, picture ? 1 : 0);
  data[offset + 4] = mesh.size.x / POSITION_STEPS;
  data[offset + 5] = mesh.size.y / POSITION_STEPS;
  data[offset + 6] = mesh.size.z / POSITION_STEPS;
  if (picture) {
    data.set(picture.across, offset + 8);
    data.set(picture.upward, offset + 12);
    data.set(picture.area ?? full, offset + 16);
  }
}

// Reuse allocations and coalesce dynamic uniform writes. Compare the packed
// values instead of object identity, since scene objects can change in place.
function uniforms(device, size) {
  const buffer = device.createBuffer({ size, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const data = new Float32Array(size / 4);
  const previous = new Float32Array(data.length);
  let initialized = 0;
  return {
    buffer, data,
    flush(length = data.length) {
      let first = 0;
      while (first < length && first < initialized && previous[first] === data[first]) first++;
      if (first === length) return 0;
      let end = length;
      while (end > first && end <= initialized && previous[end - 1] === data[end - 1]) end--;
      device.queue.writeBuffer(buffer, first * 4, data, first, end - first);
      previous.set(data.subarray(first, end), first);
      initialized = Math.max(initialized, end);
      return (end - first) * 4;
    },
  };
}

function targets(device, width, height, format, headless, multi, resolve, scene) {
  const { RENDER_ATTACHMENT, COPY_SRC, TEXTURE_BINDING } = GPUTextureUsage;
  const textures = [];
  let bytes = 0;
  function attachment(format, extra, sampleCount = 1) {
    const texture = device.createTexture({
      size: [width, height], format, usage: RENDER_ATTACHMENT | extra, sampleCount,
    });
    textures.push(texture);
    bytes += width * height * sampleCount * 4;
    return texture;
  }
  const output = headless && attachment(format, COPY_SRC);
  const depth = attachment('depth24plus', 0, multi ? 4 : 1).createView();
  // The motion filter samples a single-sample image. Native MSAA resolves
  // directly into the swapchain or the offscreen capture texture.
  const color = multi ? attachment(format, 0, 4).createView() :
    resolve && attachment(format, TEXTURE_BINDING).createView();
  const filter = resolve && device.createBindGroup({
    layout: resolve.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: scene } }, { binding: 1, resource: color }],
  });
  return {
    width, height, multi, output, depth, color, filter, bytes,
    dispose() { for (const texture of textures) texture.destroy(); },
  };
}

function depthAttachment(view, store = false) {
  return { view, depthLoadOp: 'clear', depthStoreOp: store ? 'store' : 'discard', depthClearValue: 1 };
}

/**
 * Standalone WebGPU backend for original Shot/Draw objects. The caller owns the
 * GPUDevice and optional canvas. For headless Dawn omit canvas. Native texture
 * handles come from picture(), using top-first straight RGBA or a canvas.
 */
export async function createStage(device, {
  canvas, lightweight = true, detailed = false, multisampled = true,
  format = canvas ? navigator.gpu.getPreferredCanvasFormat() : 'rgba8unorm',
} = {}) {
  if (format !== 'rgba8unorm' && format !== 'bgra8unorm') throw Error('Expected an 8-bit canvas format');
  const taps = lightweight ? 4 : detailed ? 14 : 8;
  const shadowSize = lightweight ? 512 : detailed ? 2048 : 1024;
  const { RENDER_ATTACHMENT, COPY_SRC, TEXTURE_BINDING } = GPUTextureUsage;
  const { VERTEX, INDEX, COPY_DST } = GPUBufferUsage;
  const pipelines = await createPipelines(device, { format, taps, lightweight, multisampled });
  // Submissions share one ordered queue, shadow map, uniforms and pack cache.
  // Each visible canvas retains only its own swapchain and size-dependent views.
  const surfaces = new Set();
  function attach(canvas) {
    const context = canvas?.getContext('webgpu');
    if (canvas && !context) throw Error('WebGPU canvas unavailable');
    context?.configure({ device, format, usage: RENDER_ATTACHMENT | COPY_SRC, alphaMode: 'premultiplied' });
    const surface = { canvas, context };
    surfaces.add(surface);
    return surface;
  }
  function detach(surface) {
    if (!surfaces.delete(surface)) return;
    surface.target?.dispose();
    surface.context?.unconfigure();
    if (last === surface) last = output = undefined;
  }
  const primary = attach(canvas);
  const timer = createTimer(device);
  const pictures = createPictures(device, pipelines.mip);
  const scene = uniforms(device, SCENE_BYTES);
  const frameGroup = device.createBindGroup({
    layout: pipelines.scene, entries: [{ binding: 0, resource: { buffer: scene.buffer } }],
  });
  const map = device.createTexture({
    size: [shadowSize, shadowSize], format: 'depth24plus', usage: RENDER_ATTACHMENT | TEXTURE_BINDING,
  });
  const shadowView = map.createView();
  const shadowGroup = device.createBindGroup({
    layout: pipelines.shadow,
    entries: [
      { binding: 0, resource: shadowView },
      { binding: 1, resource: device.createSampler({ compare: 'less-equal' }) },
    ],
  });
  const stream = new InstanceStream();
  const packs = new Map();
  const motions = new Set();
  const active = new Set();
  const align = device.limits.minUniformBufferOffsetAlignment;
  const stride = Math.ceil(MESH_BYTES / align) * align;
  let mesh, offsets, instances, last, output;
  let packBytes = 0;
  let frame = 0;
  let disposed = false;

  function upload(source, usage) {
    const buffer = device.createBuffer({ size: source.byteLength, usage: usage | COPY_DST });
    device.queue.writeBuffer(buffer, 0, source);
    packBytes += buffer.size;
    return buffer;
  }

  function meshGroup(handle) {
    if (handle.buffer !== mesh.buffer) {
      handle.group = device.createBindGroup({ layout: pipelines.mesh, entries: [
        { binding: 0, resource: { buffer: mesh.buffer, size: MESH_BYTES } },
        { binding: 1, resource: handle.view },
        { binding: 2, resource: pictures.sampler },
      ] });
      handle.buffer = mesh.buffer;
    }
    return handle.group;
  }

  function prepare(draws, eye, sun) {
    const required = Math.max(1, draws.length);
    if (!offsets || offsets.length < required) {
      const capacity = Math.max(required, (offsets?.length ?? 0) * 2);
      mesh?.buffer.destroy();
      mesh = uniforms(device, capacity * stride);
      offsets = Uint32Array.from({ length: capacity }, (_, i) => i * stride);
    }
    active.clear();
    for (let i = 0; i < draws.length; i++) {
      const draw = draws[i];
      if (draw.picture && !pictures.has(draw.picture.texture)) throw Error('Unresolved picture handle');
      if (draw.motion) {
        if (!motions.has(draw.motion) || active.has(draw.motion) || draw.glass || draw.packed || draw.instances.length) {
          throw Error('Expected a unique opaque motion batch from this stage');
        }
        active.add(draw.motion);
      }
      setMesh(mesh.data, offsets[i] / 4, draw);
    }
    const used = stream.fill(draws, eye, sun);
    if (used) {
      if (!instances || instances.size < used * 4) {
        const size = Math.max(used * 4, (instances?.size ?? 0) * 2);
        instances?.destroy();
        instances = device.createBuffer({ size, usage: VERTEX | COPY_DST });
      }
      device.queue.writeBuffer(instances, 0, stream.data, 0, used);
    }
    return used * 4;
  }

  function batches(pass, draws, stats, pipelines, direct, shadow, glass = false) {
    let lastPack, lastPipeline, cpuBound = false;
    for (let i = 0; i < draws.length; i++) {
      const { pack, mesh, motion, picture, casts, glass: transparent } = draws[i];
      if (!!transparent !== glass || (shadow && casts === false)) continue;
      const batch = stream.batches[i];
      const count = shadow ? batch.shadowCount : batch.count;
      if (!motion && !count) continue;
      if (!shadow) {
        const pipeline = glass ? pipelines.glass :
          direct && plainSurface(pack, mesh, !!picture) ? pipelines.plain : pipelines.solid;
        if (lastPipeline !== pipeline) pass.setPipeline(pipeline);
        lastPipeline = pipeline;
      }
      if (lastPack !== pack) {
        if (!packs.has(pack)) {
          packs.set(pack, { vertices: upload(pack.vertices, VERTEX), indices: upload(pack.indices, INDEX) });
        }
        const { vertices, indices } = packs.get(pack);
        pass.setVertexBuffer(0, vertices);
        pass.setIndexBuffer(indices, 'uint32');
        lastPack = pack;
      }
      pass.setBindGroup(1, meshGroup(picture?.texture ?? pictures.blank), offsets, i, 1);
      if (motion) {
        motion.draw(pass, shadow);
        stats.indirectCalls++;
        cpuBound = false;
      } else {
        if (!cpuBound) pass.setVertexBuffer(1, instances);
        cpuBound = true;
        pass.drawIndexed(mesh.count, count, mesh.first, 0, shadow ? batch.shadowFirst : batch.first);
        stats[shadow ? 'shadowCount' : 'colorCount'] += count;
        stats[shadow ? 'shadowTriangles' : 'triangles'] += count * mesh.count / 3;
      }
      stats.drawCalls++;
    }
  }

  function render(surface, shot, draws, width, height, resting = false, measure = true) {
    if (!surfaces.has(surface)) throw Error('Stage surface disposed');
    if (![width, height].every(n => Number.isInteger(n) && n > 0 && n <= device.limits.maxTextureDimension2D)) {
      throw RangeError('Invalid stage dimensions');
    }
    const multi = multisampled && (!lightweight || resting);
    const resolve = lightweight && !multi && pipelines.resolve;
    const { canvas, context } = surface;
    // Studio resets offscreen canvases to 1x1. Release those attachments on
    // the next submission and restore the backing size even on a cache hit.
    if (surfaces.size > 1) for (const other of surfaces) {
      if (other !== surface && other.target && other.canvas?.width === 1 && other.canvas.height === 1) {
        other.target.dispose();
        other.target = undefined;
      }
    }
    if (canvas) {
      // Shrink stale axes before expanding the other one on orientation changes.
      if (canvas.width > width) canvas.width = width;
      if (canvas.height > height) canvas.height = height;
      if (canvas.width < width) canvas.width = width;
      if (canvas.height < height) canvas.height = height;
    }
    let target = surface.target;
    if (!target || target.width !== width || target.height !== height || target.multi !== multi) {
      target?.dispose();
      surface.target = target = targets(device, width, height, format, !context, multi, resolve, scene.buffer);
    }
    const { eye, sun, direct } = setScene(scene.data, shot, width, height, shadowSize);
    const instanceBytes = prepare(draws, eye, sun);
    const meshBytes = draws.length && mesh.flush((offsets[draws.length - 1] + MESH_BYTES) / 4);
    const stats = {
      frame: frame++, drawCalls: 0, indirectCalls: 0, colorCount: 0, shadowCount: 0,
      triangles: 0, shadowTriangles: 0, instanceBytes,
      uploadBytes: instanceBytes + scene.flush() + meshBytes + active.size * 4,
    };
    const timing = measure ? timer?.start(stats.frame) : undefined;
    const encoder = device.createCommandEncoder();
    if (active.size) {
      for (const { motion, frame } of draws) motion?.reset(encoder, frame);
      const compute = encoder.beginComputePass({ timestampWrites: timing?.writes('compute') });
      compute.setPipeline(pipelines.motion);
      for (const motion of active) motion.dispatch(compute);
      compute.end();
    }
    const shadow = encoder.beginRenderPass({
      colorAttachments: [],
      depthStencilAttachment: depthAttachment(shadowView, true),
      timestampWrites: timing?.writes('shadow'),
    });
    shadow.setPipeline(pipelines.caster);
    shadow.setBindGroup(0, frameGroup);
    batches(shadow, draws, stats, null, direct, true);
    shadow.end();

    last = surface;
    output = context ? context.getCurrentTexture() : target.output;
    const view = output.createView();
    const color = encoder.beginRenderPass({
      colorAttachments: [{
        view: target.color || view, resolveTarget: multi ? view : undefined,
        loadOp: 'clear', storeOp: multi ? 'discard' : 'store', clearValue: [0, 0, 0, 0],
      }],
      depthStencilAttachment: depthAttachment(target.depth),
      timestampWrites: timing?.writes('color'),
    });
    const shaders = multi ? pipelines.multi : pipelines.single;
    color.setBindGroup(0, frameGroup);
    color.setBindGroup(2, shadowGroup);
    batches(color, draws, stats, shaders, direct, false);
    if (shot.ground) {
      color.setPipeline(shaders.ground);
      color.setBindGroup(1, meshGroup(pictures.blank), offsets, 0, 1);
      color.draw(4);
      stats.drawCalls++;
    }
    batches(color, draws, stats, shaders, direct, false, true);
    color.end();
    if (resolve) {
      const filter = encoder.beginRenderPass({
        colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }],
        timestampWrites: timing?.writes('resolve'),
      });
      filter.setPipeline(resolve);
      filter.setBindGroup(0, target.filter);
      filter.draw(4);
      filter.end();
      stats.drawCalls++;
    }
    timing?.resolve(encoder);
    device.queue.submit([encoder.finish()]);
    timing?.collect();
    // Requested resident sizes, excluding swapchain, driver overhead, command
    // encoders and diagnostic buffers. Estimate depth24plus as 4 bytes/texel.
    stats.bufferBytes = SCENE_BYTES + mesh.buffer.size + packBytes + (instances?.size ?? 0);
    for (const motion of motions) stats.bufferBytes += motion.bufferBytes;
    stats.textureBytes = shadowSize * shadowSize * 4 + pictures.bytes;
    for (const slot of surfaces) stats.textureBytes += slot.target?.bytes ?? 0;
    return stats;
  }

  return {
    canvas, format, lightweight, taps, shadowSize, render: render.bind(null, primary),
    surface(canvas) {
      if (disposed || !canvas) throw Error('Stage surface unavailable');
      for (const surface of surfaces) if (surface.canvas === canvas) throw Error('Stage surface already mounted');
      const surface = attach(canvas);
      return { render: render.bind(null, surface), dispose: () => detach(surface) };
    },
    picture(source, previous) {
      if (disposed) throw Error('Stage disposed');
      return pictures.picture(source, previous);
    },
    deletePicture: pictures.remove,
    grid(pack, config) {
      if (disposed) throw Error('Stage disposed');
      const motion = createMotion(device, pipelines.motion, scene.buffer, pack, config, m => motions.delete(m));
      motions.add(motion);
      return motion;
    },
    readPixels() {
      if (!output || disposed) throw Error('Render a frame before readback');
      return readPixels(device, output);
    },
    async timings() { return timer ? timer.drain() : []; },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const surface of surfaces) detach(surface);
      timer?.dispose();
      scene.buffer.destroy();
      mesh?.buffer.destroy();
      instances?.destroy();
      map.destroy();
      pictures.dispose();
      for (const { vertices, indices } of packs.values()) {
        vertices.destroy();
        indices.destroy();
      }
      packs.clear();
      active.clear();
      for (const motion of motions) motion.dispose();
    },
  };
}
