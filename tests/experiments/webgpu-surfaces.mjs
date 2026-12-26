import { createStage } from '../../experiments/webgpu/stage.mjs';
import { POSITION_STEPS, VERTEX_BYTES } from '@stage/engine/models.ts';
import { still, vec } from '@stage/engine/math.ts';
import { material } from '@stage/engine/shaders.ts';
import { studioLight } from '@stage/look.ts';

// Dawn has no browser swapchain. Use real, independently sized GPU textures
// with the same configure/acquire lifecycle and alpha mode as a visible slot.
function canvas() {
  const surface = { width: 1, height: 1 };
  let config, texture;
  const context = {
    configure(options) {
      config = options;
      if (config.alphaMode !== 'premultiplied') throw Error('Incorrect canvas alpha');
    },
    getCurrentTexture() {
      const { width, height } = surface;
      if (texture?.width !== width || texture?.height !== height) {
        texture?.destroy();
        const { device, format, usage } = config;
        texture = device.createTexture({ size: [width, height], format, usage });
      }
      return texture;
    },
    unconfigure() { texture?.destroy(); config = undefined; },
  };
  surface.getContext = kind => kind === 'webgpu' ? context : null;
  return surface;
}

// CCW, facing the camera. A known red top and blue bottom distinguish
// texture Y inversion, viewport inversion and BGRA readback errors.
function label(stage) {
  const vertices = new ArrayBuffer(4 * VERTEX_BYTES);
  const view = new DataView(vertices);
  for (let i = 0; i < 4; i++) {
    const at = VERTEX_BYTES * i;
    if (i === 1 || i === 2) view.setUint16(at, POSITION_STEPS, true);
    if (i >= 2) view.setUint16(at + 2, POSITION_STEPS, true);
    view.setUint8(at + 6, material.label);
    view.setUint8(at + 7, 252);
    view.setInt8(at + 10, 127);
  }
  const mesh = { min: vec(-1, -1), size: vec(2, 2), first: 0, count: 6 };
  const pack = { vertices, indices: new Uint32Array([0, 1, 2, 0, 2, 3]) };
  const data = new Uint8Array([255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 255, 0, 0, 255, 255]);
  const texture = stage.picture({ width: 2, height: 2, data });
  const picture = { texture, across: [.5, 0, 0, .5], upward: [0, .5, 0, .5] };
  return { mesh, pack, picture, instances: [{ at: still }] };
}

export async function checkSurfaces(gpu) {
  const adapter = await gpu.requestAdapter();
  const timestamps = adapter.features.has('timestamp-query');
  const device = await adapter.requestDevice({ requiredFeatures: timestamps ? ['timestamp-query'] : [] });
  device.pushErrorScope('validation');
  const stage = await createStage(device, { format: 'bgra8unorm' });
  try {
    const shot = {
      camera: { eye: vec(0, 0, 6), target: vec(), fov: 2 * Math.atan(1 / 6), near: 1, far: 10 },
      focus: { center: vec(), radius: 2 },
      light: studioLight(vec(.65, .45, .5), false),
    };
    const draws = [label(stage)];
    const a = canvas(), b = canvas();
    const left = stage.surface(a), right = stage.surface(b);
    const first = left.render(shot, draws, 48, 32, false, false);
    const pixels = await stage.readPixels();
    const top = 4 * (48 * 6 + 24), bottom = 4 * (48 * 25 + 24);
    if (pixels[top] <= pixels[top + 2] || pixels[bottom + 2] <= pixels[bottom]) throw Error('Inverted image');
    const second = right.render(shot, draws, 64, 48, true);
    if (second.bufferBytes !== first.bufferBytes || second.textureBytes <= first.textureBytes) {
      throw Error('Unexpected shared resource accounting');
    }
    a.width = a.height = 1;
    b.width = b.height = 1;
    const again = left.render(shot, draws, 48, 32, false, false);
    const actual = await stage.readPixels();
    if (a.width !== 48 || a.height !== 32 || first.textureBytes !== again.textureBytes ||
        actual.some((value, i) => value !== pixels[i])) throw Error('Canvas restoration failed');
    left.dispose();
    right.dispose();
    const times = await stage.timings();
    if (timestamps && (times.length !== 1 || times[0].frame !== second.frame)) throw Error('Unexpected timer samples');
    const error = await device.popErrorScope();
    if (error) throw Error(error.message);
    return true;
  } finally {
    stage.dispose();
    device.destroy();
  }
}
