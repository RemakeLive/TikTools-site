// Untimed parity fixture. Readbacks and draw instrumentation stay out of the landing.
import { Shelf } from '../../landing/src/stage/shelf.ts';
import { cartridgeLabel } from '../../landing/src/stage/pictures.ts';
import { looks } from '../../landing/src/shelf-looks.ts';
import { cartridgeIds } from '../../landing/src/sections-content.ts';
import { decodePack } from '../../landing/src/stage/engine/models.ts';
import { Visible } from '../../landing/src/stage/engine/visible.ts';
import { swiftOptions } from '../../landing/src/stage/engine/swift.ts';
import { difference } from './metrics.mjs';

async function surface(mode, sources) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('data-cartridge-labels', '');
  let fail, linked;
  const ready = new Promise((resolve, reject) => { fail = reject; linked = resolve; });
  const backend = new Visible(true, () => fail(Error('Shelf context or program unavailable')), { ...swiftOptions, shelfLabels: mode !== 'normal' }, true);
  const labels = sources.map(source => backend.picture(source));
  backend.mount(canvas);
  backend.whenReady(canvas, linked);
  await ready;
  const gl = canvas.getContext('webgl2');
  const debug = gl.getExtension('WEBGL_debug_renderer_info');
  const adapter = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  const uploads = { array: 0, images: 0, arrayMips: 0, regularMips: 0 };
  let calls;
  const observe = (method, count) => {
    const original = gl[method].bind(gl);
    gl[method] = (...args) => { count(...args); return original(...args); };
  };
  observe('texStorage3D', () => {
    uploads.array++;
    if (mode === 'fallback') throw Error('Injected array allocation failure');
  });
  observe('texSubImage3D', () => uploads.images++);
  observe('generateMipmap', target => {
    if (target === gl.TEXTURE_2D_ARRAY) uploads.arrayMips++;
    else if (target === gl.TEXTURE_2D) uploads.regularMips++;
  });
  observe('drawElementsInstanced', (_mode, n, _type, _offset, instances) => {
    const pass = gl.isEnabled(gl.POLYGON_OFFSET_FILL) ? calls.shadow : calls.color;
    pass.draws++;
    pass.instances += instances;
    pass.triangles += n / 3 * instances;
  });
  return {
    mode, adapter, uploads, labels,
    capture({ shot, draws }, { width, height }, resting) {
      const pass = () => ({ draws: 0, instances: 0, triangles: 0 });
      calls = { color: pass(), shadow: pass() };
      backend.submit(canvas, shot, draws, width, height, resting, paint => paint());
      const pixels = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      if (gl.getError() !== gl.NO_ERROR) throw Error('WebGL error in ' + mode);
      return { calls, pixels, png: canvas.toDataURL() };
    },
    replace(source) { backend.picture(source, labels[3]); },
    dispose() { labels.forEach(id => backend.deletePicture(id)); backend.dispose(); },
  };
}

window.compareShelf = async encoded => {
  const pack = decodePack(Uint8Array.from(atob(encoded), ch => ch.charCodeAt(0)).buffer);
  if (!(await document.fonts.load('850 58px "Public Sans"')).length) throw Error('Missing Public Sans');
  const sources = cartridgeIds.map(id => cartridgeLabel(id, looks[id].tone));
  const modes = [];
  const shots = [];
  const previews = [];
  try {
    for (const mode of ['normal', 'array', 'fallback']) modes.push(await surface(mode, sources));
    const [control] = modes;
    if (!modes.every(m => m.adapter === control.adapter && String(m.labels) === String(control.labels))) {
      throw Error('Incompatible shelf contexts');
    }
    const shelf = new Shelf(pack, cartridgeIds.map((id, i) => ({ color: looks[id].color, label: control.labels[i] })));
    function capture(name, size, resting = false, save = false) {
      const frame = shelf.shoot(size);
      const captures = modes.map(m => m.capture(frame, size, resting));
      const [baseline] = captures;
      const results = Object.fromEntries(modes.map(({ mode }, i) => {
        const { calls, pixels, png } = captures[i];
        if (save) previews.push({ name: name + '-' + mode, png });
        return [mode, { ...calls, ...difference(baseline.pixels, pixels) }];
      }));
      shots.push({ name, size, resting, results });
    }
    const desktop = { width: 896, height: 230 };
    const narrow = { width: 416, height: 340 };
    const row = cartridgeIds.map((_, i) => ({ x: i * 120 + 88, y: 22, width: 100 }));
    shelf.arrange(row);
    shelf.update(1 / 60, true);
    capture('idle', desktop, true, true);
    shelf.chosen = 4;
    shelf.near = 2;
    for (let i = 1; i <= 64; i++) {
      shelf.update(1 / 60, false);
      if ([1, 3, 8, 17, 32, 64].includes(i)) capture('turn-' + i, desktop, false, i === 3);
    }
    shelf.arrange(row.map((b, i) => [0, 2].includes(i) ? { ...b, x: -160 } : b));
    capture('culled', desktop);
    shelf.arrange(row.map((_, i) => ({ x: 64 + (i % 4) * 96, y: i < 4 ? 173 : 10, width: 80 })));
    shelf.chosen = 6;
    shelf.update(1 / 60, true);
    capture('narrow', narrow, true, true);
    const beforeChange = modes.map(m => ({ ...m.uploads }));
    const updated = cartridgeLabel('repo', '#ffe595');
    for (const m of modes) m.replace(updated);
    capture('changed', narrow, true);
    return { adapter: control.adapter, labelTriangles: pack.meshes.get('label').count / 3, shots, previews,
      uploads: Object.fromEntries(modes.map((m, i) => [m.mode, { beforeChange: beforeChange[i], final: m.uploads }])) };
  } finally {
    for (const mode of modes) mode.dispose();
  }
};
