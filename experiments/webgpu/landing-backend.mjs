import { createStage } from './stage.mjs';

const MAX_SURFACES = 6;

function software(adapter) {
  const info = adapter.info ?? {};
  return !!(info.isFallbackAdapter || adapter.isFallbackAdapter ||
    /swiftshader|llvmpipe|softpipe|software|basic render/i.test([info.vendor, info.architecture, info.description].join(' ')));
}

// Drop-in surface contract for Studio's optional Visible branch. All canvases
// use one device, scene renderer, model cache, shadow map and picture registry.
function visible(stage, measure, close) {
  const slots = new Map();
  const pictures = new Map();
  let handle = 0;
  let disposed = false;

  function resolve(draw) {
    const { picture } = draw;
    if (!picture) return draw;
    const entry = pictures.get(picture.texture);
    if (!entry) throw Error('Unknown WebGPU picture');
    if (entry.source) {
      entry.texture = stage.picture(entry.source, entry.texture);
      entry.source = undefined;
    }
    return { ...draw, picture: { ...picture, texture: entry.texture } };
  }

  return {
    engine: 'webgpu',
    threaded: false,
    lightweight: stage.lightweight,
    mount(canvas) {
      if (disposed || slots.has(canvas) || slots.size >= MAX_SURFACES) throw Error('WebGPU surface unavailable');
      slots.set(canvas, { ticket: 0 });
    },
    unmount(canvas) {
      const slot = slots.get(canvas);
      slots.delete(canvas);
      slot?.surface?.dispose();
    },
    picture(source, previous) {
      if (disposed) throw Error('WebGPU renderer disposed');
      const id = pictures.has(previous) ? previous : ++handle;
      pictures.set(id, { source, texture: pictures.get(id)?.texture });
      return id;
    },
    deletePicture(id) {
      const entry = pictures.get(id);
      if (entry?.texture) stage.deletePicture(entry.texture);
      pictures.delete(id);
    },
    submit(canvas, shot, draws, width, height, resting, present) {
      const slot = slots.get(canvas);
      if (!slot) throw Error('Missing WebGPU surface');
      const ticket = ++slot.ticket;
      present(() => {
        // Keep context acquisition, picture uploads and resizing inside
        // Studio's visibility and generation check. Reject old mounts too.
        if (slots.get(canvas) !== slot || ticket !== slot.ticket) return;
        slot.surface ??= stage.surface(canvas);
        const resolved = draws.some(draw => draw.picture) ? draws.map(resolve) : draws;
        slot.surface.render(shot, resolved, width, height, resting, measure);
      });
    },
    timings: () => stage.timings(),
    dispose() {
      if (disposed) return;
      disposed = true;
      slots.clear();
      pictures.clear();
      close();
    },
  };
}

/**
 * Opt-in only. Resolve null before touching a landing canvas if WebGPU is
 * unavailable. The caller can then use its existing WebGL backend. Keep the
 * timeout below useStage's 15 s startup deadline to leave time for fallback.
 */
export async function openWebGPU(detailed, onLost, {
  measure = false, timeout = 7500, gpu = globalThis.navigator?.gpu,
  createCanvas = () => document.createElement('canvas'), createRenderer = createStage,
} = {}) {
  if (!gpu) return null;
  let device, stage, backend;
  let closed = false;
  let cancel;
  const unavailable = new Promise(resolve => { cancel = () => resolve(null); });

  function close() {
    if (closed) return;
    closed = true;
    device?.removeEventListener('uncapturederror', fail);
    stage?.dispose();
    device?.destroy();
  }
  function fail() {
    if (closed) return;
    if (backend) {
      backend.dispose();
      onLost();
    } else {
      close();
      cancel();
    }
  }

  async function open() {
    const adapter = await gpu.requestAdapter({ powerPreference: 'high-performance' });
    if (closed || !adapter) return null;
    const requiredFeatures = measure && adapter.features.has('timestamp-query') ? ['timestamp-query'] : [];
    const acquired = await adapter.requestDevice({ requiredFeatures });
    if (closed) { acquired.destroy(); return null; }
    device = acquired;
    void device.lost.then(fail, fail);
    device.addEventListener('uncapturederror', fail);
    device.pushErrorScope('validation');
    const renderer = await createRenderer(device, {
      format: gpu.getPreferredCanvasFormat(), detailed, lightweight: software(adapter), multisampled: true,
    });
    if (closed) { renderer.dispose(); return null; }
    stage = renderer;
    // Probe the actual device/format/configuration on a disposable surface.
    // getContext() permanently chooses the context type for its canvas.
    const probe = createCanvas();
    probe.width = probe.height = 1;
    stage.surface(probe).dispose();
    if (await device.popErrorScope() || closed) return null;
    return visible(stage, measure, close);
  }

  const timer = setTimeout(fail, timeout);
  try {
    backend = await Promise.race([open(), unavailable]);
    return closed ? null : backend;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
    if (!backend) close();
  }
}
