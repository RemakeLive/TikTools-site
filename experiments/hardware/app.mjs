import { gate60, gate60ms, stream60 } from './gate.mjs';
import { visibility } from './visibility.mjs';
import { requireAdapter, probeAdapters } from './software.mjs';
import { models, record, artwork } from './fixtures.mjs';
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
    number(result.pacing?.interval.p95), number(result.pacing?.drainIncludedPerFrame), number(gpu.p95), colorCount.p50, colorTriangles.p50,
    result.images[0]?.visibility ? Math.min(...result.images.map(im => im.visibility.covered)) : '—',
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
    'computeSubmission', 'computeCount', 'computeCalls', 'instanceBytes', 'indexBytes', 'bufferBytes', 'streamBytes',
    'seedCalls', 'seedTriangles', 'colorCount', 'shadowCount', 'colorTriangles', 'shadowTriangles', 'uploadBytes']) {
    result[key] = summary(frames.map(f => f[key]));
  }
  for (const key of ['total', 'shadow', 'color', 'compute', 'resolve']) {
    result[key === 'total' ? 'gpu' : key] = summary(frames.map(f => f.gpu?.[key]));
  }
  result.shadowReuses = frames.filter(f => f.shadowReused).length;
  result.withinBudget = frames.filter(f => f.elapsed <= 1000 / 60).length;
  return result;
}

async function measure(config, names, exportFrames = false) {
  const allowed = ['disk', 'spans', 'stream', 'swift', 'packet', 'published', 'round2', 'lean', 'retained', 'lit', 'seeds', 'lamp', 'centers', 'shaded', 'opaque', 'direct', 'copy', 'faces', 'projected', 'filtered', 'gpu', 'gpuFull'];
  if (!names.length || new Set(names).size !== names.length || names.some(n => !allowed.includes(n)) ||
    names[0].startsWith('gpu')) throw Error('Start with a unique WebGL reference and known engines');
  cancel = false;
  byId('rows').replaceChildren();
  byId('previews').replaceChildren();
  const { width, height, count, mixed, samples, rounds } = config;
  if (exportFrames) byId('form').style.display = 'none';
  const started = now();
  const packs = await models();
  if (config.pointer && (count || config.trajectory || config.still)) throw Error('Use --pointer alone');
  if (config.trajectory && (count || config.still || samples * rounds % 56 !== 0)) {
    throw Error('Use complete 56-frame motion trajectories without grid or still mode');
  }
  if (count && names.some(n => ['lit', 'seeds', 'lamp', 'centers', 'shaded', 'opaque', 'retained'].includes(n))) {
    throw Error('The interactive variants require landing scenes');
  }
  const candidate = count ? 'stream' : 'swift';
  if (config.gate && (names.join() !== 'published,' + candidate || mixed || config.still ||
      !(count || config.trajectory) || samples * rounds < 112)) {
    throw Error('Usa el recorrido o la cuadrícula completa en movimiento con al menos 112 muestras.');
  }
  if (!count && (names.includes('stream') || names.includes('packet'))) throw Error('Select grid for stream or packet');
  if (config.gate && (width < config.css.width || height < config.css.height ||
      width * config.css.height !== height * config.css.width ||
      (config.detailed ? width < 1280 || height < 720 : width < 780 || height < 844))) {
    throw Error('Selecciona 1366 × 768 o 780 × 844 para la prueba de 60 Hz.');
  }
  const tape = count ? null : record(packs, config.css, config.trajectory, config.pointer, await artwork());
  const results = {};
  const report = { versions: __versions, config, userAgent: navigator.userAgent, dpr: devicePixelRatio,
    viewport: [innerWidth, innerHeight], preparation: now() - started, order: [], failures: [], results };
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
    if (frame.paged && frame.colorCount > 0 && frame.colorCount <= expected &&
        frame.shadowCount > 0 && frame.shadowCount <= expected) return;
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
        // Compile every material and exercise each phase before measurement.
        const warmup = config.trajectory ? [1, 4, 8, 12, 16, 20, 24, 28, 33, 41, 45, 49, 55]
          : Array.from({ length: (count ? 3 : tape.frames.length) - 1 }, (_, i) => i + 1);
        for (const i of warmup) {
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
      // Vary which engine goes first at a given pose on the second traversal.
      const cycle = config.trajectory ? Math.floor(round * samples / 56) : 0;
      const withinCycle = config.trajectory ? round * samples % 56 : 0;
      if ((config.trajectory ? Math.floor(withinCycle / samples) + cycle : round) % 2) order.reverse();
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
      const span = config.trajectory ? 56 : samples * rounds;
      const runs = samples * rounds / span;
      const keys = [...stages.keys()];
      for (let run = 0; run < runs; run++) {
        const order = run % 2 ? [...keys].reverse() : keys;
        for (const name of order) {
          const stage = stages.get(name);
          if (!stage) continue;
          progress('Cadencia · ' + name + ' · ' + (run + 1) + ' / ' + runs);
          pane.replaceChildren(stage.canvas);
          try {
            const starts = [];
            for (let i = 0; i < span; i++) {
              await next();
              check();
              starts.push(now());
              await stage.run(i, false, true);
            }
            await stage.end();
            const total = now() - starts[0];
            const pace = results[name].pacing ??= { starts: [], passes: [], total: 0 };
            pace.total += total;
            pace.passes.push({ starts, total });
            pace.starts.push(...starts);
            pace.interval = summary(pace.passes.flatMap(p => p.starts.slice(1).map((t, i) => t - p.starts[i])));
            pace.drainIncludedPerFrame = pace.total / pace.starts.length;
          } catch (e) {
            failed(name, e);
          }
        }
      }
    }
    // Independent no-drain pipeline trial. Check the system adapter before
    // starting and again against the live contexts in gate60.
    if (config.gate) {
      report.softwareControl = 'system';
      report.requireGPU = true;
      report.probe = config.probe;
      requireAdapter('gl', report.probe);
      for (const [name, stage] of stages) {
        requireAdapter(name, stage.info);
        progress('Prueba continua de 60 Hz · ' + name);
        pane.replaceChildren(stage.canvas);
        pane.scrollIntoView({ block: 'center' });
        results[name].stream60 = await stream60(stage, config, check);
      }
    }
    // Optional CDP observation occurs on an additional, explicitly marked pass.
    if (config.markers) {
      for (const [name, stage] of stages) {
        if (!stage.gl) throw Error('Only WebGL markers are supported');
        pane.replaceChildren(stage.canvas);
        pane.scrollIntoView({ block: 'center' });
        window.markedRun = i => stage.run(i, false, true);
        window.markedEnd = stage.end;
        try { await window.observeStage(name, stage.info.copy ? '2d' : 'visible-gl'); }
        finally { delete window.markedRun; delete window.markedEnd; }
      }
    }
    const n = config.gateFrames ?? samples * rounds;
    const captures = !count ? tape.frames.map((_, i) => i)
      : n < 28 ? [0, Math.max(1, n - 1)] : Array.from({ length: 8 }, (_, j) => Math.round(j * (n - 1) / 7));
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
          // Compare every frame, including the shadow-cache and gift transitions.
          // Export only selected raw trajectory frames to keep the CDP payload bounded.
          const save = exportFrames && (!config.trajectory || [2, 11, 12, 20, 22, 30, 32, 44, 51, 54].includes(i));
          const result = compare(config, frame, reference, save || preview);
          if (stage.gl && (config.gate || config.audit)) {
            stage.audit ??= visibility(stage.gl, width, height, stage.page);
            result.visibility = await stage.audit(() => stage.run(i, false, true));
          }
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
          if (!save) delete result.png;
          if (exportFrames) result.saved = save;
          results[name].images.push(result);
          if (save) {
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
      k + ' · ' + r.info.adapter + ' · ' + adapterLabel(k, r.info) + ' · sombras ' + r.info.shadowSize), ...warning].join('\n');
    for (const [name, result] of Object.entries(results)) {
      result.summary = summarize(result.frames);
      show(name, result);
    }
    if (exportFrames && tape) report.fixture = { frames: tape.frames, pictures: tape.pictures.map(canvas => canvas.toDataURL()) };
    if (config.gate) {
      report.gate = gate60(report, candidate);
      report.gate60ms = gate60ms(report, candidate);
      const status = { 'pipeline-pass': 'Cumple la prueba de envío y GPU', miss: 'No alcanza el objetivo', inconclusive: 'Resultado no concluyente' };
      for (const [label, result] of [['60 ms', report.gate60ms], ['60 Hz', report.gate]]) {
        byId('details').textContent += '\n' + [label, status[result.status], ...result.reasons].join(' · ');
      }
    }
    const title = report.failures.length ? 'Prueba parcial. Consulta los errores de WebGPU.' : 'Prueba terminada';
    progress([title, count ? count + ' piezas' : config.trajectory ? 'Recorrido de 56 poses' : config.pointer ? 'Puntero · parada fija' : '14 vistas', width + ' × ' + height,
      samples * rounds + ' muestras', config.still ? 'reposo' : 'movimiento'].join(' · '));
    return report;
  } finally {
    for (const stage of stages.values()) stage.dispose();
    pane.replaceChildren();
  }
}
window.measure = measure;
function adapterLabel(name, info) {
  try {
    requireAdapter(name, info);
    return 'adaptador gráfico identificado';
  } catch {
    return /swiftshader|llvmpipe|software|basic render/i.test(info.adapter) || info.fallback
      ? 'renderizado por software' : 'hardware sin verificar';
  }
}
byId('check').onclick = async () => {
  byId('check').disabled = byId('start').disabled = true;
  try {
    const adapters = await probeAdapters(byId('gpu').checked);
    byId('details').textContent = Object.entries(adapters).map(([name, info]) =>
      name + ' · ' + (info.adapter || 'no disponible') + ' · ' + adapterLabel(name, info)).join('\n');
  } finally {
    byId('check').disabled = byId('start').disabled = false;
  }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) cancel = true; });
byId('stop').onclick = () => { cancel = true; };
function updateCompare() {
  const gate = byId('gate').checked;
  if (gate) {
    if (+byId('samples').value < 56) byId('samples').value = '56';
    if (['544x306x1366x768', '298x323x390x422'].includes(byId('size').value)) byId('size').value = '1366x768x1366x768';
  }
  for (const name of ['compare', 'hardware', 'gpu']) byId(name).disabled = gate;
}
byId('gate').addEventListener('change', updateCompare);
byId('still').addEventListener('change', updateCompare);
updateCompare();
byId('form').onsubmit = async event => {
  event.preventDefault();
  byId('stop').disabled = false;
  byId('check').disabled = byId('start').disabled = true;
  byId('save').disabled = true;
  byId('details').textContent = '';
  try {
    const [width, height, cw, ch] = byId('size').value.split('x').map(Number);
    const trajectory = byId('scene').value === 'path';
    const count = trajectory ? 0 : +byId('scene').value;
    if (trajectory && byId('still').checked) throw Error('Selecciona 14 vistas para la prueba en reposo.');
    const gate = byId('gate').checked;
    const strict = gate || byId('hardware').checked;
    const includeGPU = !gate && byId('gpu').checked;
    const adapters = strict ? await probeAdapters(includeGPU) : {};
    for (const [name, info] of Object.entries(adapters)) requireAdapter(name, info);
    const total = 2 * +byId('samples').value;
    const samples = trajectory ? 14 : total / 2;
    const config = { trajectory, gate, audit: true, probe: adapters.gl, width, height, css: { width: cw, height: ch }, count, samples, rounds: total / samples,
      pace: count < 100000, mixed: !!count && byId('mixed').checked, still: byId('still').checked, detailed: cw >= 760 };
    const engines = ['published', count ? 'stream' : 'swift'];
    if (!gate && byId('compare').checked) {
      engines.push('lean');
      if (!count && !config.still) engines.push('shaded');
      if (count && !config.still) engines.push('packet');
    }
    if (includeGPU && count) engines.push('gpuFull');
    if (includeGPU) engines.push('gpu');
    const report = await measure(config, engines);
    report.requireGPU = strict;
    if (strict) {
      for (const [name, result] of Object.entries(report.results)) requireAdapter(name, result.info);
      if (report.warnings.length) throw Error(report.warnings.join(' '));
    }
    byId('save').onclick = () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
      link.download = 'TikTools-' + (count || 'landing') + '-' + width + 'x' + height + '.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3000);
    };
    byId('save').disabled = false;
  } catch (e) {
    progress(e.message.replace('Hardware not verified for ', 'No se ha podido verificar la GPU de '));
  } finally {
    byId('stop').disabled = true;
    byId('check').disabled = byId('start').disabled = false;
  }
};
