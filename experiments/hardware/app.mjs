import { models, record } from './fixtures.mjs';
import { difference, summary } from './metrics.mjs';
import { webgl } from './gl.mjs';
import { gpu } from './gpu.mjs';

const byId = name => document.getElementById(name);
const next = () => new Promise(requestAnimationFrame);
const now = () => performance.now();
const progress = message => byId('progress').textContent = message;
const number = n => Number.isFinite(n) ? n.toFixed(2) : '—';
let cancel = false;
function check() {
  if (cancel || document.hidden) throw Error('Prueba interrumpida. Mantén esta pestaña en primer plano.');
}

function show(name, result) {
  const { elapsed, gpu, colorCount, colorTriangles } = result.summary;
  const row = byId('rows').insertRow();
  for (const value of [name, elapsed.n, number(elapsed.p50), number(elapsed.p95), number(elapsed.p99),
    number(result.pacing?.interval.p95), number(gpu.p95), colorCount.p50, colorTriangles.p50,
    result.images.length ? number(Math.max(...result.images.map(im => im.mae))) : '—']) {
    row.insertCell().textContent = value;
  }
}

function image(pixels, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const bytes = new Uint8ClampedArray(pixels);
  for (let i = 0; i < bytes.length; i += 4) {
    const alpha = bytes[i + 3];
    if (alpha > 0 && alpha < 255) for (let j = i; j < i + 3; j++) bytes[j] = 255 * bytes[j] / alpha;
  }
  ctx.putImageData(new ImageData(bytes, width, height), 0, 0);
  return canvas.toDataURL();
}

function compare(config, frame, reference, save) {
  const { width, height } = config;
  const { pixels, index, target } = frame;
  const result = { index, target, ...difference(reference, pixels) };
  if (frame.presentedPixels) result.copy = difference(pixels, frame.presentedPixels);
  if (save) result.png = image(pixels, width, height);
  return result;
}

function summarize(frames) {
  const result = {};
  for (const key of ['elapsed', 'interval', 'update', 'submission', 'present', 'wait', 'drawCalls',
    'colorCount', 'shadowCount', 'colorTriangles', 'shadowTriangles', 'uploadBytes']) {
    result[key] = summary(frames.map(f => f[key]));
  }
  for (const key of ['total', 'shadow', 'color', 'compute', 'resolve']) {
    result[key === 'total' ? 'gpu' : key] = summary(frames.map(f => f.gpu?.[key]));
  }
  result.withinBudget = frames.filter(f => f.elapsed <= 1000 / 60).length;
  return result;
}

async function measure(config, names, exportFrames = false) {
  const allowed = ['published', 'direct', 'copy', 'faces', 'projected', 'filtered', 'gpu', 'gpuFull'];
  if (!names.length || new Set(names).size !== names.length || names.some(n => !allowed.includes(n)) ||
    names[0].startsWith('gpu')) throw Error('Start with a unique WebGL reference and known engines');
  cancel = false;
  byId('rows').replaceChildren();
  byId('previews').replaceChildren();
  const { width, height, count, mixed, samples, rounds } = config;
  if (exportFrames) byId('form').style.display = 'none';
  const started = now();
  const packs = await models();
  const tape = count ? null : record(packs, config.css);
  const results = {};
  const report = { versions: __versions, config, userAgent: navigator.userAgent, dpr: devicePixelRatio,
    preparation: now() - started, order: [], failures: [], results };
  const stages = new Map();
  const warning = [];
  const pane = byId('stage');
  function failed(name, error) {
    check();
    if (!name.startsWith('gpu')) throw error;
    stages.get(name)?.dispose();
    stages.delete(name);
    delete results[name];
    if (!error.unavailable) report.failures.push(name);
    warning.push(name + ' · ' + error.message);
  }
  function validate(frame) {
    const expected = mixed ? Math.ceil(count / 4) : count;
    if (count && (frame.colorCount !== expected || frame.shadowCount !== expected)) {
      throw Error('Unexpected drawn instances ' + JSON.stringify([expected, frame.colorCount, frame.shadowCount]));
    }
  }
  try {
    for (const kind of names) {
      progress('Preparando ' + kind + '…');
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      pane.replaceChildren(canvas);
      const start = now();
      let stage;
      try {
        if (kind === 'gpu' || kind === 'gpuFull') {
          const gl = stages.values().next().value;
          stage = await gpu(canvas, packs, { ...config, fullGeometry: kind === 'gpuFull' }, tape, gl.info);
        } else stage = await webgl(kind, canvas, packs, config, tape);
        const { info } = stage;
        const firstInfo = stages.values().next().value?.info;
        if (info.backing[0] !== width || info.backing[1] !== height ||
          firstInfo && ['shadowSize', 'lightweight', 'effectiveSamples'].some(k => firstInfo[k] !== info[k])) {
          stage.dispose();
          throw Error('Incompatible quality settings');
        }
        stage.canvas = canvas;
        stages.set(kind, stage);
        const first = await stage.run(0);
        validate(first);
        const result = results[kind] = { info, first, initAndFirst: now() - start, frames: [], images: [] };
        for (let i = 1; i < (count ? 3 : tape.frames.length); i++) {
          check();
          validate(await stage.run(i));
        }
        result.warmup = now() - start - result.initAndFirst;
      } catch (e) {
        failed(kind, e);
      }
    }
    report.warnings = warning;
    for (let round = 0; round < rounds; round++) {
      const order = [...stages.keys()];
      if (round % 2) order.reverse();
      report.order.push(order);
      for (const name of order) {
        const stage = stages.get(name);
        pane.replaceChildren(stage.canvas);
        progress(name + ' · ' + (round + 1) + ' / ' + rounds);
        try {
          let previous;
          for (let i = 0; i < samples; i++) {
            await next();
            check();
            const start = now();
            const frame = await stage.run(round * samples + i);
            validate(frame);
            frame.interval = i ? start - previous : null;
            frame.round = round;
            previous = start;
            results[name].frames.push(frame);
          }
        } catch (e) {
          failed(name, e);
        }
      }
    }
    // Separate rAF pass without per-frame waits, query polling, counters or
    // image readbacks. Include a final drain so queueing cannot hide a backlog.
    if (config.pace) {
      for (const [name, stage] of stages) {
        progress('Cadencia · ' + name);
        pane.replaceChildren(stage.canvas);
        try {
          const starts = [];
          for (let i = 0; i < samples * rounds; i++) {
            await next();
            check();
            starts.push(now());
            await stage.run(i, false, true);
          }
          await stage.end();
          const end = now();
          results[name].pacing = { starts, interval: summary(starts.slice(1).map((t, i) => t - starts[i])),
            total: end - starts[0], drainIncludedPerFrame: (end - starts[0]) / starts.length };
        } catch (e) {
          failed(name, e);
        }
      }
    }
    const captures = count ? [0, Math.max(1, rounds * samples - 1)] : tape.frames.map((_, i) => i);
    progress('Verificando imágenes…');
    for (const i of captures) {
      let reference;
      for (const [name, stage] of stages) {
        check();
        pane.replaceChildren(stage.canvas);
        try {
          const frame = await stage.run(i, true);
          validate(frame);
          reference ??= frame.pixels;
          const preview = count ? !i : i === 2;
          const result = compare(config, frame, reference, exportFrames || preview);
          if (preview) {
            const figure = document.createElement('figure');
            const caption = document.createElement('figcaption');
            caption.textContent = name;
            const img = new Image();
            img.src = result.png;
            img.alt = name;
            figure.append(img, caption);
            byId('previews').append(figure);
          }
          if (!exportFrames) delete result.png;
          results[name].images.push(result);
          if (exportFrames) {
            const chunks = [];
            for (let j = 0; j < frame.pixels.length; j += 16384) chunks.push(String.fromCharCode(...frame.pixels.subarray(j, j + 16384)));
            result.rgba = btoa(chunks.join(''));
          }
        } catch (e) {
          failed(name, e);
        }
      }
    }
    byId('details').textContent = [...Object.entries(results).map(([k, r]) =>
      k + ' · ' + r.info.adapter + ' · sombras ' + r.info.shadowSize), ...warning].join('\n');
    for (const [name, result] of Object.entries(results)) {
      result.summary = summarize(result.frames);
      show(name, result);
    }
    if (exportFrames && tape) report.fixture = { frames: tape.frames, pictures: tape.pictures.map(canvas => canvas.toDataURL()) };
    const title = report.failures.length ? 'Prueba parcial. Consulta los errores de WebGPU.' : 'Prueba terminada';
    progress([title, count ? count + ' piezas' : '14 vistas', width + ' × ' + height,
      samples * rounds + ' muestras', config.still ? 'reposo' : 'movimiento'].join(' · '));
    return report;
  } finally {
    for (const stage of stages.values()) stage.dispose();
    pane.replaceChildren();
  }
}
window.measure = measure;
document.addEventListener('visibilitychange', () => { if (document.hidden) cancel = true; });
byId('stop').onclick = () => { cancel = true; };
byId('form').onsubmit = async event => {
  event.preventDefault();
  byId('stop').disabled = false;
  byId('start').disabled = true;
  byId('save').disabled = true;
  byId('details').textContent = '';
  try {
    const [width, height, cw, ch] = byId('size').value.split('x').map(Number);
    const count = +byId('scene').value;
    const samples = +byId('samples').value;
    const config = { width, height, css: { width: cw, height: ch }, count, samples, rounds: 2,
      pace: count < 100000, mixed: !!count && byId('mixed').checked, still: byId('still').checked, detailed: cw >= 760 };
    const report = await measure(config, ['published', 'direct', 'filtered', 'gpu']);
    byId('save').onclick = () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
      link.download = 'TikTools-' + (count || 'landing') + '-' + width + 'x' + height + '.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3000);
    };
    byId('save').disabled = false;
  } catch (e) {
    progress(e.message);
  } finally {
    byId('stop').disabled = true;
    byId('start').disabled = false;
  }
};
