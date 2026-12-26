import { swiftOptions, packetOptions } from '@stage/engine/swift.ts';
import { lightOptions } from '@stage/engine/light.ts';
import { leanOptions, shadedOptions } from '@stage/engine/lean.ts';
import { projectedFragment } from '@stage/engine/projected.ts';
import { FaceFilter } from '@stage/engine/face.ts';
import { Renderer as RoundTwo } from '@r2/renderer.ts';
import { FaceFilter as PreviousFilter } from '@r2/face.ts';
import { projectedFragment as previousLighting } from '@r2/projected.ts';
import { Renderer as Published } from '@published';
import { Renderer } from '@stage/engine/renderer.ts';
import { sceneFor } from './replay.mjs';
import { orbitGrid } from './orbit-grid.mjs';
import { fixedGrid, optimize } from './optional.mjs';

const now = () => performance.now();
async function drain(gl) {
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) throw Error('WebGL context lost');
  gl.flush();
  const deadline = now() + 45_000;
  try {
    for (;;) {
      if (globalThis.scheduler?.postTask) await scheduler.postTask(() => {}, { delay: 1 });
      else await new Promise(resolve => setTimeout(resolve, 1));
      const state = gl.clientWaitSync(sync, 0, 0);
      if (state === gl.ALREADY_SIGNALED || state === gl.CONDITION_SATISFIED) return;
      if (state !== gl.TIMEOUT_EXPIRED || now() > deadline) throw Error('WebGL fence failed');
    }
  } finally {
    gl.deleteSync(sync);
  }
}

// Count actual API submissions, including the shadow pass. No synchronous reads during render().
function profile(renderer, motion) {
  const { gl } = renderer;
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  let frame, pass, active, incomplete;
  const queries = [];
  // Buffer storage requested after instrumentation. Excludes texture storage,
  // constructor geometry, driver bookkeeping and swapchain attachments.
  const bound = new Map(), sizes = new Map();
  const wrap = (name, record) => {
    const fn = gl[name].bind(gl);
    gl[name] = (...args) => {
      if (frame) record(...args);
      return fn(...args);
    };
  };
  function stop() {
    if (active) gl.endQuery(ext.TIME_ELAPSED_EXT);
    active = false;
  }
  function switchTo(name) {
    if (pass === name) return;
    stop();
    pass = name;
    if (name === 'shadow') frame.shadowReused = false;
    if (!ext) return;
    const q = gl.createQuery();
    if (!q) { incomplete = true; return; }
    queries.push([name, q]);
    gl.beginQuery(ext.TIME_ELAPSED_EXT, q);
    active = true;
  }
  if (motion) {
    const update = motion.update.bind(motion);
    motion.update = context => {
      if (!frame) return update(context);
      const start = now();
      switchTo('compute');
      update(context);
      frame.computeSubmission += now() - start;
    };
  }
  wrap('bindFramebuffer', (target, buffer) => {
    if (target === gl.READ_FRAMEBUFFER) return;
    if (buffer === renderer.shadowTarget) switchTo('shadow');
    else switchTo(buffer || !renderer.resolve || frame.still && renderer.multisampled ? 'color' : 'resolve');
  });
  let depthOnly = false;
  wrap('colorMask', (r, g, b, a) => { depthOnly = !(r || g || b || a); });
  wrap('drawElementsInstanced', (mode, count, type, offset, instances) => {
    frame.drawCalls++;
    if (depthOnly) {
      frame.seedCalls++;
      frame.seedTriangles += instances * count / 3;
      return;
    }
    frame[pass + 'Count'] += instances;
    frame[pass + 'Triangles'] += instances * count / 3;
  });
  wrap('drawElements', (_mode, count) => {
    const page = renderer.faces?.activePage;
    if (!page) throw Error('Unattributed indexed draw');
    frame.paged = true;
    frame.drawCalls++;
    frame[pass + 'Count'] += page.instances;
    frame[pass + 'Triangles'] += count / 3;
  });
  wrap('drawArrays', (mode, first, count) => {
    frame.drawCalls++;
    if (mode === gl.POINTS && pass === 'compute') {
      frame.computeCalls++;
      frame.computeCount += count;
    }
  });
  function upload(target, src, offset = 0, length = 0, initial = false) {
    if (typeof src === 'number' || !src) return;
    const stride = src.BYTES_PER_ELEMENT ?? 1;
    const bytes = length ? length * stride : src.byteLength - offset * stride;
    frame.uploadBytes += bytes;
    if (initial) frame.staticBytes += bytes;
    else if (target === gl.ELEMENT_ARRAY_BUFFER) frame.indexBytes += bytes;
    else frame.instanceBytes += bytes;
  }
  if (renderer.faces?.pages) wrap('uniform2i', () => {
    if (!renderer.faces.activePage) return;
    frame.pageUniformBytes += 8;
    frame.uploadBytes += 8;
  });
  wrap('bindBuffer', (target, buffer) => bound.set(target, buffer));
  wrap('deleteBuffer', buffer => sizes.delete(buffer));
  wrap('bufferData', (target, src, usage, offset = 0, length = 0) => {
    const stride = src.BYTES_PER_ELEMENT ?? 1;
    sizes.set(bound.get(target), typeof src === 'number' ? src : (length ? length * stride : src.byteLength - offset * stride));
    upload(target, src, offset, length, usage === gl.STATIC_DRAW);
  });
  wrap('bufferSubData', (target, dest, src, offset, length) => upload(target, src, offset, length));
  return {
    timer: !!ext,
    begin(still) {
      pass = null;
      incomplete = false;
      frame = { still, shadowReused: true, pageUniformBytes: 0, computeCalls: 0, computeCount: 0, computeSubmission: 0,
        seedCalls: 0, seedTriangles: 0, instanceBytes: 0, indexBytes: 0, staticBytes: 0, drawCalls: 0, colorCount: 0, shadowCount: 0, colorTriangles: 0, shadowTriangles: 0, uploadBytes: 0 };
    },
    stop,
    finish() {
      const gpu = {};
      let valid = !incomplete && !!queries.length && !gl.getParameter(ext.GPU_DISJOINT_EXT);
      for (const [name, q] of queries) {
        valid = valid && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE);
        if (valid) gpu[name] = (gpu[name] ?? 0) + gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6;
        gl.deleteQuery(q);
      }
      queries.length = 0;
      if (valid && frame.shadowReused) gpu.shadow = 0;
      if (valid) gpu.total = Object.values(gpu).reduce((a, b) => a + b, 0);
      const sample = { ...frame, gpu: valid ? gpu : null,
        bufferBytes: [...sizes.values()].reduce((a, b) => a + b, 0),
        streamBytes: renderer.stream?.data?.byteLength ?? null };
      frame = null;
      return sample;
    },
  };
}

export async function webgl(kind, canvas, packs, config, tape) {
  const stream = kind === 'stream';
  if (stream && !config.count) throw Error('Stream requires a positive grid count');
  const copy = kind === 'published' || kind === 'copy';
  const baseline = kind === 'published';
  const previous = kind === 'round2';
  const diagnostic = ['retained', 'lit', 'seeds', 'lamp', 'centers', 'opaque'].includes(kind);
  const retain = ['opaque', 'retained'].includes(kind);
  const shadows = ['opaque', 'lit'].includes(kind);
  const color = kind === 'seeds';
  const lantern = kind === 'lamp';
  const { width, height, detailed } = config;
  const ctx = copy ? canvas.getContext('2d') : null;
  const renderer = new (baseline ? Published : previous ? RoundTwo : Renderer)({
    fragment: previous ? previousLighting : diagnostic || stream || ['filtered', 'projected'].includes(kind) ? projectedFragment : undefined,
    filter: config.still ? undefined : previous ? gl => new PreviousFilter(gl)
      : diagnostic || ['filtered', 'faces'].includes(kind) ? gl => new FaceFilter(gl, retain, ['opaque', 'centers'].includes(kind)) : undefined,
    retain, shadowWork: shadows, colorWork: color, lanternWork: lantern,
    ...(kind === 'packet' ? packetOptions : kind === 'swift' ? swiftOptions : kind === 'disk' ? { ...leanOptions, ...lightOptions }
      : kind === 'spans' ? { ...swiftOptions, fragment: projectedFragment } : kind === 'lean' ? leanOptions : kind === 'shaded' ? shadedOptions : {}),
    shadowSize: config.shadowSize, canvas: copy ? undefined : canvas, detailed, onLost() {},
  });
  const { gl } = renderer;
  renderer.canvas.width = width;
  renderer.canvas.height = height;
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const adapter = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  const samples = gl.getParameter(gl.SAMPLES);
  const effectiveSamples = renderer.lightweight && !config.still ? 1 : Math.max(1, samples);
  await renderer.compile();
  const source = kind === 'filtered' && config.count ? fixedGrid(packs, config, renderer.shadowSize) : packs;
  let scene, motionFallback;
  if (stream) {
    scene = orbitGrid(source, config);
    try { scene.motion.compile(gl); }
    catch (error) {
      if (renderer.lost) throw error;
      scene.motion.dispose();
      motionFallback = String(error);
      scene = undefined;
    }
  }
  scene ??= sceneFor(renderer, source, config, tape, !baseline);
  const select = !config.count && optimize(kind, renderer);
  const meter = profile(renderer, scene.motion);
  return {
    gl, page: renderer.faces?.pages ? () => renderer.faces.activePage : undefined,
    info: { adapter, motion: stream ? (motionFallback ? 'cpu-fallback' : 'transform-feedback') : undefined,
      motionFallback, lightweight: renderer.lightweight, shadowSize: renderer.shadowSize,
      multisampled: renderer.multisampled, samples, effectiveSamples, backing: [gl.drawingBufferWidth, gl.drawingBufferHeight], timer: meter.timer, copy },
    dispose() {
      scene.motion?.dispose();
      if (renderer.dispose) renderer.dispose();
      else gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
    end: () => drain(gl),
    async run(index, capture = false, streaming = false) {
      const still = config.still;
      if (!streaming) meter.begin(still);
      const start = now();
      const { shot, draws, target } = scene.frame(index);
      const filtered = select && !still ? select(shot, draws, width, height) : draws;
      const updated = now();
      renderer.render(shot, filtered, width, height, still);
      if (!streaming) meter.stop();
      const submitted = now();
      if (copy) renderer.present(ctx, width, height);
      const presented = now();
      if (streaming) return target;
      let pixels, presentedPixels;
      if (capture) {
        if (ctx) {
          presentedPixels = ctx.getImageData(0, 0, width, height).data;
          for (let i = 0; i < presentedPixels.length; i += 4) {
            const a = presentedPixels[i + 3];
            for (let j = i; j < i + 3; j++) presentedPixels[j] *= a / 255;
          }
        }
        const raw = new Uint8Array(width * height * 4);
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, raw);
        const row = width * 4;
        pixels = new Uint8Array(raw.length);
        for (let y = 0; y < height; y++) pixels.set(raw.subarray(y * row, y * row + row), (height - y - 1) * row);
      }
      await drain(gl);
      const done = now();
      const stats = meter.finish();
      if (gl.getError() !== gl.NO_ERROR || renderer.lost) throw Error('WebGL error');
      return { index, target, ...stats, pixels, presentedPixels, update: updated - start, submission: submitted - updated,
        present: presented - submitted, wait: done - presented, elapsed: done - start };
    },
  };
}
