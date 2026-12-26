import { Renderer } from '../../landing/src/stage/engine/renderer.ts';
import { decodePack } from '../../landing/src/stage/engine/models.ts';
import { javascript, wasm } from './kernel.js';
import { fixture } from './fixture.js';

const width = 528, height = 320; // Same 1.65 aspect as the CPU benchmark.
const tick = () => new Promise(requestAnimationFrame);
const now = () => performance.now();

async function fence(gl) {
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) throw Error('WebGL fence unavailable');
  gl.flush();
  const deadline = now() + 30000;
  try {
    do {
      await scheduler.postTask(() => {}, { delay: 1 });
      const status = gl.clientWaitSync(sync, 0, 0);
      if (status === gl.CONDITION_SATISFIED || status === gl.ALREADY_SIGNALED) return;
      if (status !== gl.TIMEOUT_EXPIRED) throw Error('WebGL fence failed');
    } while (now() < deadline);
    throw Error('WebGL fence timed out');
  } finally {
    gl.deleteSync(sync);
  }
}

window.setup = async ({ count, mixed }) => {
  const pack = decodePack(await (await fetch('/gifts.bin')).arrayBuffer());
  const mesh = pack.meshes.get('coin');
  const { poses, shot, camera, light, scene } = fixture(mesh, count, mixed);
  const module = await WebAssembly.compile(await (await fetch('/stream.wasm')).arrayBuffer());
  const methods = { js: javascript(scene, poses), simd: wasm(module, scene, poses) };
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  document.body.append(canvas);
  const renderer = new Renderer({ canvas, detailed: true, onLost: () => console.error('Context lost') });
  await renderer.compile();
  const { gl, stream } = renderer;
  const rect = canvas.getBoundingClientRect();
  if (document.hidden || rect.width !== width || rect.height !== height || rect.right > innerWidth ||
      rect.bottom > innerHeight || gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height) {
    throw Error('Visible canvas dimensions differ');
  }
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const adapter = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  const draws = [{ pack, mesh, instances: [] }];
  const batch = { first: 0 };
  stream.batches[0] = batch;
  let method, dy, fills = 0;
  // Override just this fixture's stream. The camera and light stay fixed.
  // Both inputs are resident. Upload directly from the selected output view.
  stream.fill = (list, view, key) => {
    if (list !== draws || list.length !== 1 || list[0].mesh !== mesh) throw Error('Unexpected draw');
    for (let i = 0; i < 16; i++) {
      if (view[i] !== camera[i] || key[i] !== light[i]) throw Error('Stale visibility planes');
    }
    method.fill(dy, true);
    fills++;
    stream.data = method.rows;
    batch.count = method.ranges[0];
    batch.shadowFirst = method.ranges[1];
    batch.shadowCount = method.ranges[2];
    return Math.max(batch.count, batch.shadowFirst + batch.shadowCount) * 16;
  };

  function draw(name, offset) {
    const before = fills;
    method = methods[name];
    dy = offset;
    renderer.render(shot, draws, width, height, false);
    if (fills !== before + 1 || !batch.count || !batch.shadowCount ||
        (!mixed && (batch.count !== count || batch.shadowCount !== count))) throw Error('Invalid submission');
  }
  function check() {
    if (renderer.lost || gl.getError() !== gl.NO_ERROR) throw Error('WebGL error');
  }

  // Untimed readbacks must happen before yielding the non-preserved backbuffer.
  const captures = [];
  let previous;
  for (const offset of [-4, 4]) {
    let reference, ranges;
    for (const name of ['js', 'simd']) {
      await tick();
      draw(name, offset);
      const bytes = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
      const pixels = new Uint32Array(bytes.buffer);
      const png = canvas.toDataURL();
      await fence(gl);
      check();
      if (name === 'js') {
        reference = pixels;
        ranges = [...method.ranges];
      } else if (!method.ranges.every((value, i) => value === ranges[i])) throw Error('Visibility differs');
      let changed = 0, covered = 0, motion = 0;
      for (let i = 0; i < pixels.length; i++) {
        if (bytes[i * 4 + 3] > 8) covered++;
        if (pixels[i] !== reference[i]) changed++;
        if (previous && pixels[i] !== previous[i]) motion++;
      }
      if (covered < width * height * .005 || changed || (previous && !motion)) throw Error('Pixel check failed');
      captures.push({ name, offset, ranges, changed, covered, motion, png });
    }
    previous = reference;
  }

  window.block = async ({ name, start, size, samples }) => {
    const frames = [];
    // Prime each block and attribute the following rAF interval to this frame.
    for (let i = -1; i <= size; i++) {
      await tick();
      const begin = now();
      if (i > 0) frames[i - 1].interval = begin - frames[i - 1].start;
      if (i === size) break;
      const offset = 4 * Math.sin(2 * Math.PI * (start + i) / samples);
      draw(name, offset);
      const submitted = now();
      await fence(gl);
      const end = now();
      check();
      if (i >= 0) frames.push({ start: begin, offset, submit: submitted - begin, fenceWait: end - submitted,
        total: end - begin, visible: batch.count, shadows: batch.shadowCount });
    }
    return frames;
  };
  return { adapter, backing: [width, height], lightweight: renderer.lightweight, shadowSize: renderer.shadowSize,
    trianglesPerCoin: mesh.count / 3, captures, wasmBytes: methods.simd.bytes, isolated: crossOriginIsolated };
};
