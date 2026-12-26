import { Machine } from '@stage/machine.ts';
import { cartridgeLabel } from '@stage/pictures.ts';
import { Renderer } from '@stage/engine/renderer.ts';
import { decodePack } from '@stage/engine/models.ts';
import { story, grid, signature } from './scenes.mjs';

const now = () => performance.now();
async function drain(gl) {
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) throw Error('WebGL context lost');
  gl.flush();
  const deadline = now() + 30_000;
  try {
    for (;;) {
      // WebGL may not signal a fence until control has returned to the browser.
      // Avoid a busy polling loop contaminating the process CPU measurement.
      await scheduler.postTask(() => {}, { delay: 1 });
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status === gl.CONDITION_SATISFIED || status === gl.ALREADY_SIGNALED) return;
      if (status !== gl.TIMEOUT_EXPIRED || now() > deadline) throw Error('WebGL fence failed or timed out');
    }
  } finally {
    gl.deleteSync(sync);
  }
}

function instrument(renderer) {
  const gl = renderer.gl;
  let frame, shadow;
  const bound = new Map(), sizes = new Map();
  function wrap(name, record) {
    const call = gl[name].bind(gl);
    gl[name] = (...args) => {
      record(...args);
      return call(...args);
    };
  }
  wrap('bindBuffer', (target, buffer) => bound.set(target, buffer));
  wrap('deleteBuffer', buffer => sizes.delete(buffer));
  const bytes = (src, offset = 0, length = 0) => length
    ? length * src.BYTES_PER_ELEMENT : src.byteLength - offset * (src.BYTES_PER_ELEMENT ?? 1);
  wrap('bufferData', (target, src, usage, offset, length) => {
    const n = typeof src === 'number' ? src : bytes(src, offset, length);
    sizes.set(bound.get(target), n);
    if (typeof src !== 'number') frame.uploadBytes += n;
  });
  wrap('bufferSubData', (target, dest, src, offset, length) => frame.uploadBytes += bytes(src, offset, length));
  wrap('bindFramebuffer', (target, buffer) => {
    if (target !== gl.READ_FRAMEBUFFER) shadow = buffer === renderer.shadowTarget;
  });
  wrap('drawElementsInstanced', (mode, count, type, offset, instances) => {
    if (mode !== gl.TRIANGLES) throw Error('Unknown mesh mode');
    const pass = shadow ? frame.shadow : frame.color;
    pass.draws++;
    pass.instances += instances;
    pass.triangles += count * instances / 3;
  });
  wrap('drawArrays', (mode, first, count) => {
    if (mode !== gl.TRIANGLE_STRIP) throw Error('Unknown fullscreen mode');
    frame.quads++;
    frame.quadTriangles += count - 2;
  });
  const pass = () => ({ draws: 0, instances: 0, triangles: 0 });
  return {
    start: () => frame = { color: pass(), shadow: pass(), quads: 0, quadTriangles: 0, uploadBytes: 0 },
    // Excludes textures, renderbuffers, driver overhead and allocations before instrumentation.
    bufferBytes: () => [...sizes.values()].reduce((sum, n) => sum + n, 0),
  };
}

async function decode(reference, width, height) {
  const image = new Image();
  image.src = reference;
  await image.decode();
  if (image.width !== width || image.height !== height) throw Error('Reference size differs');
  const ctx = new OffscreenCanvas(width, height).getContext('2d');
  ctx.drawImage(image, 0, 0);
  return ctx.getImageData(0, 0, width, height).data;
}

async function difference(png, reference, width, height) {
  // Decode both PNGs the same way. A direct canvas read can round premultiplied alpha differently.
  const pixels = await decode(png, width, height);
  const base = await decode(reference, width, height);
  let intersection = 0, union = 0, sum = 0, max = 0, changed = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3], b = base[i + 3];
    if (Math.max(a, b) <= 8) continue;
    union++;
    if (Math.min(a, b) > 8) intersection++;
    let delta = Math.abs(a - b);
    for (let c = i; c < i + 3; c++) delta += Math.abs(pixels[c] * a - base[c] * b) / 255;
    sum += delta;
    max = Math.max(max, delta / 4);
    if (delta > 0) changed++;
  }
  return { changed, union, silhouetteIoU: intersection / union, meanRGBA: sum / (union * 4), maxPixelMean: max };
}

window.setup = async config => {
  const { width, height, count, requireGPU } = config;
  const css = { width: innerWidth, height: innerWidth < 900 ? Math.round(innerHeight / 2) : innerHeight };
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.style.cssText = 'display:block;width:' + css.width + 'px;height:' + css.height + 'px';
  document.body.append(canvas);
  const rect = canvas.getBoundingClientRect();
  if (rect.left < 0 || rect.top < 0 || rect.right > innerWidth || rect.bottom > innerHeight) throw Error('Hidden canvas');
  const ctx = canvas.getContext('2d');
  const start = now();
  const packs = {};
  for (const name of count ? ['machine'] : ['machine', 'gifts']) {
    const response = await fetch('/' + name + '.bin');
    packs[name] = decodePack(await response.arrayBuffer());
  }
  const decoded = now();
  const renderer = new Renderer({ detailed: innerWidth >= 760, onLost: () => console.error('Context lost') });
  await renderer.compile();
  const compiled = now();
  const gl = renderer.gl;
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const adapter = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  if (requireGPU && (renderer.lightweight || !debug || /swiftshader|llvmpipe|softpipe|software|WebKit WebGL/i.test(adapter))) {
    throw Error('Hardware not verified: ' + adapter);
  }
  const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const stats = instrument(renderer);
  const scene = count ? grid(packs, config) : story(renderer, packs, css);
  if (count && config.textured) {
    const texture = renderer.picture(cartridgeLabel('brand', '#ffbf3a', 'TikTools'));
    scene.frame(0).draws[0].picture = { texture, ...Machine.labelMap };
  }
  await drain(gl);
  const prepared = now();
  const samples = gl.getParameter(gl.SAMPLES);
  async function draw(index) {
    await new Promise(requestAnimationFrame);
    const frame = stats.start();
    const query = timer && gl.createQuery();
    const start = now();
    const { shot, draws, target } = scene.frame(index);
    const updated = now();
    if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
    renderer.render(shot, draws, width, height, false);
    if (query) gl.endQuery(timer.TIME_ELAPSED_EXT);
    const submitted = now();
    renderer.present(ctx, width, height);
    const presented = now();
    await drain(gl);
    const end = now();
    let gpu = null;
    if (query) {
      if (gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE) && !gl.getParameter(timer.GPU_DISJOINT_EXT)) {
        gpu = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;
      }
      gl.deleteQuery(query);
    }
    if (gl.getError() !== gl.NO_ERROR || renderer.lost) throw Error('WebGL error');
    const expected = config.mixed ? count / 4 : count;
    if (count && (frame.color.instances !== expected || frame.shadow.instances !== expected)) {
      throw Error('Incorrect grid visibility: ' + JSON.stringify(frame));
    }
    return { target, ...frame, update: updated - start, render: submitted - updated, present: presented - submitted,
      submit: presented - start, fenceWait: end - presented, total: end - start, gpu, start };
  }
  const first = await draw(0);
  const firstFrameMs = now() - start;
  await draw(1);
  const emptyFenceStart = now();
  await drain(gl);
  const emptyFenceMs = now() - emptyFenceStart;
  window.measure = async n => {
    const frames = [];
    for (let i = 0; i < n; i++) {
      const frame = await draw(i);
      frame.interval = i ? frame.start - frames[i - 1].start : null;
      frames.push(frame);
    }
    return { frames, memory: { webglBuffers: stats.bufferBytes(), instanceStream: renderer.stream?.data?.byteLength,
      simulationState: scene.stateBytes, packedInput: scene.packedBytes },
      drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight] };
  };
  window.signatures = () => Array.from({ length: config.samples }, (_, i) => signature(scene.frame(i)));
  window.capture = async (pose, reference) => {
    const index = count ? config.samples - 1 : pose;
    const frame = await draw(index);
    const hash = signature(scene.frame(index));
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let covered = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 8) covered++;
    const coverage = covered / (width * height);
    if (coverage < .005) throw Error('Empty canvas');
    const png = canvas.toDataURL();
    const diff = reference ? await difference(png, reference, width, height) : null;
    return { target: frame.target, hash, coverage, diff, png };
  };
  return { adapter, css, backing: [width, height], dpr: devicePixelRatio, viewport: [innerWidth, innerHeight],
    lightweight: renderer.lightweight, shadowSize: renderer.shadowSize, samples, timerQuery: !!timer,
    emptyFenceMs, seed: scene.seed, captures: scene.captures, first, firstFrameMs, fetchDecodeMs: decoded - start,
    compileMs: compiled - decoded, prepareMs: prepared - compiled, isolated: crossOriginIsolated };
};
