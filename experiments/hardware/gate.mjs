// A separate, instrumented pass. An observed fence only bounds completion of earlier
// GL commands. Neither it nor a successful submission tells us which pixels were shown.
import { summary } from './metrics.mjs';
import { requireAdapter } from './software.mjs';

const budget = 1000 / 60;
const poses = 56;
// Times are in milliseconds. Keep exact-budget misses alongside the bounds
// for normal clock jitter at nominal 59.94/60 Hz. No tolerance on CPU/GPU p95.
const limits = {
  interval95: budget + 1, interval99: budget + 2, longestGap: 2 * budget + 1,
  rolling60: 1000 + budget / 2, drainMean: budget + .05,
  maxPending: 2, observed95: 2 * budget + 1, observedMax: 3 * budget + 1,
  minIoU: .9995, maxMAE: .05, maxOutlierFraction: .0001,
};
const next = () => new Promise(requestAnimationFrame);
const now = () => performance.now();
const intervals = values => values.slice(1).map((t, i) => t - values[i]);

// Calibrate once per matched run. Keep at least twelve full traversals and add
// whole ones on high-refresh screens. Never truncate a slower engine to match time.
async function sampleCount(config, check) {
  if (!config.gateFrames) {
    const times = [];
    for (let i = 0; i < 15; i++) {
      times.push(await next());
      check();
    }
    const interval = summary(intervals(times)).p50;
    config.gateFrames = poses * Math.max(12, Math.ceil(10_500 / Math.max(2, interval) / poses));
  }
  return config.gateFrames;
}

export async function stream60(stage, config, check) {
  const { gl } = stage;
  if (!gl) throw Error('WebGL 2 required for the cadence gate');
  requireAdapter('gl', stage.info);
  const frames = [];
  const queue = [];
  const count = await sampleCount(config, check);
  function poll() {
    while (queue.length) {
      const { sync, frame } = queue[0];
      const state = gl.clientWaitSync(sync, 0, 0);
      if (state === gl.TIMEOUT_EXPIRED) break;
      if (state !== gl.ALREADY_SIGNALED && state !== gl.CONDITION_SATISFIED) throw Error('Cadence fence failed');
      frame.observed = now();
      gl.deleteSync(sync);
      queue.shift();
    }
  }
  try {
    // Poll only once per rAF. No pixel reads, timer queries or per-pose waits.
    for (let id = 0; id < count; id++) {
      const raf = await next();
      check();
      poll();
      if (queue.length >= 8 || (id && now() - frames[0].start > 120_000)) {
        return { frames, stopped: queue.length >= 8 ? 'backlog' : 'timeout' };
      }
      const frame = { id, pose: config.count ? id : id % poses, raf, start: now() };
      frame.target = await stage.run(id, false, true);
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) throw Error('Cadence fence unavailable');
      queue.push({ sync, frame });
      gl.flush();
      frame.submitted = now();
      frames.push(frame);
    }
    while (queue.length) {
      await next();
      check();
      poll();
      if (now() - frames.at(-1).submitted > 5000) return { frames, stopped: 'drain timeout' };
    }
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Cadence WebGL error');
    return { frames };
  } finally {
    for (const { sync } of queue) gl.deleteSync(sync);
  }
}

function requireEvidence(condition, message) {
  if (!condition) throw Error(message);
}

function timed(values) {
  return { ...summary(values), overBudget: values.filter(t => t > budget + 1e-6).length };
}

function streaming(result, config) {
  const { frames, stopped } = result.stream60 ?? {};
  requireEvidence(!stopped, 'incomplete stream (' + stopped + ')');
  requireEvidence(Array.isArray(frames) && frames.length === config.gateFrames &&
    frames.length >= 12 * poses && frames.length % poses === 0, 'incomplete stream');
  let head = 0, maxPending = 0;
  const windows = [];
  for (const [i, frame] of frames.entries()) {
    const { id, pose, start, raf, submitted, observed } = frame;
    const prev = frames[i - 1];
    requireEvidence(id === i && pose === (config.count ? i : i % poses) && frame.target === target(config, i) &&
      [start, raf, submitted, observed].every(Number.isFinite) && raf >= 0 &&
      start >= raf && submitted >= start && observed >= submitted &&
      (!prev || (raf > prev.raf && start >= prev.submitted && submitted > prev.submitted && observed >= prev.observed)),
    'missing, stale or disordered stream sample ' + i);
    // Outstanding at this submission, including the new command. At equal,
    // quantized timestamps the new command still cannot have been polled yet.
    while (head < i && frames[head].observed <= start) head++;
    maxPending = Math.max(maxPending, i - head + 1);
    if (i >= 60) windows.push(submitted - frames[i - 60].submitted);
  }
  const last = frames.at(-1);
  const span = last.submitted - frames[0].submitted;
  requireEvidence(span >= 10_000, 'less than ten seconds of submissions');
  return {
    frames: frames.length, span, maxPending, drain: last.observed - last.submitted,
    drainIncludedPerFrame: (last.observed - frames[0].start) / frames.length,
    rafInterval: timed(intervals(frames.map(f => f.raf))),
    submitInterval: timed(intervals(frames.map(f => f.submitted))),
    cpuToSubmit: timed(frames.map(f => f.submitted - f.start)),
    rafToSubmit: timed(frames.map(f => f.submitted - f.raf)),
    // Upper bound measured at the next rAF that observed this fence. No
    // compositor work or display wait is known to be included in that age.
    fenceObservationAge: timed(frames.map(f => f.observed - f.start)),
    rolling60Intervals: summary(windows),
  };
}

function target(config, i) {
  if (config.count) return i;
  i %= poses;
  return i < 28 ? 'scroll-' + i : i < 42 ? 'pointer-' + (i - 28) : 'gift-' + (i - 42);
}

function measure(result, config, reference, probe) {
  const { frames, images, info } = result;
  const { width, height, samples, rounds, count } = config;
  requireAdapter(count && result !== reference ? 'stream' : 'gl', info);
  requireEvidence(info.adapter === probe.adapter, 'adapter changed');
  requireEvidence(info.lightweight === false && info.multisampled === true && info.effectiveSamples >= 2 &&
    info.effectiveSamples === info.samples && info.samples === reference.info.samples &&
    info.shadowSize === (config.detailed ? 2048 : 1024) &&
    info.backing[0] === width && info.backing[1] === height, 'reduced or mismatched rendering quality');
  requireEvidence(frames.length === samples * rounds, 'missing serialized samples');
  for (const [i, f] of frames.entries()) {
    requireEvidence(f.index === i && f.target === target(config, i) && f.still === false &&
      [f.update, f.submission, f.present, f.elapsed].every(v => Number.isFinite(v) && v >= 0) &&
      f.elapsed > 0 && [f.colorCount, f.colorTriangles, f.drawCalls].every(v => Number.isInteger(v) && v > 0) &&
      (count ? f.colorCount === count && f.shadowCount === count &&
        f.colorTriangles === count * 120 && f.shadowTriangles === count * 120 &&
        (result === reference || f.computeCount === count && f.computeCalls === 1) :
        f.colorCount === reference.frames[i].colorCount && f.colorTriangles === reference.frames[i].colorTriangles &&
        (f.shadowReused === true || f.shadowCount > 0 && f.shadowTriangles > 0 &&
          f.shadowCount === reference.frames[i].shadowCount && f.shadowTriangles === reference.frames[i].shadowTriangles)),
    'mismatched serialized pose or workload ' + i);
  }
  const captures = Array.from({ length: count ? 8 : poses }, (_, i) => count ? Math.round(i * (config.gateFrames - 1) / 7) : i);
  requireEvidence(images.length === captures.length, 'incomplete image coverage');
  const valid = im => im.visible > 0 && im.visible <= width * height && Number.isFinite(im.mae) &&
    im.mae >= 0 && im.mae <= limits.maxMAE && im.silhouetteIoU >= limits.minIoU && im.silhouetteIoU <= 1 &&
    Number.isInteger(im.outliers) && im.outliers >= 0 && im.outliers <= limits.maxOutlierFraction * width * height;
  for (const [i, im] of images.entries()) {
    requireEvidence(im.index === captures[i] && im.target === target(config, im.index) && valid(im) &&
      (!info.copy || valid(im.copy)), 'incomplete or divergent image ' + i);
    // Independent single-sample depth/ID pass. An API draw count alone
    // cannot establish that an instance covered even one surviving pixel.
    const v = im.visibility;
    requireEvidence(v && v.samples === 1 && Number.isInteger(v.covered) && v.covered > 0 &&
        v.covered === reference.images[i].visibility?.covered &&
        v.covered <= v.submitted && v.pixels >= v.covered && v.pixels <= width * height &&
        (!count || v.submitted === count && v.covered === count),
      'incomplete or mismatched pixel coverage ' + i);
  }
  const gpu = timed(frames.map(f => f.gpu?.total).filter(v => Number.isFinite(v) && v > 0));
  requireEvidence(info.timer === false || gpu.n === frames.length, 'incomplete GPU timer evidence');
  return { serialized: timed(frames.map(f => f.elapsed)), gpu, stream: streaming(result, config) };
}

// Validate raw evidence, never the rounded table or user-entered FPS. The result
// is deliberately scoped to this replay, resolution and browser-reported adapter.
export function gate60(report, candidate) {
  const metrics = {};
  const reasons = [];
  const verdict = { status: 'inconclusive', candidate, budget, limits, reasons, metrics,
    evidence: 'browser-reported WebGL adapter and pipeline only', compositor: null, scanout: null };
  try {
    const { config: c, results, probe, versions } = report;
    requireEvidence(report.requireGPU === true && report.softwareControl === 'system', 'system adapter preflight required');
    requireAdapter('gl', probe ?? {});
    requireEvidence(versions?.dirty === false && /^[0-9a-f]{40}$/.test(versions.candidate) &&
      versions.published === '2ab2c3ebed240308aa95cea50b864a310b9c0a14', 'unverified build');
    requireEvidence(report.warnings?.length === 0 && report.failures?.length === 0 &&
      candidate === (c.count ? 'stream' : 'swift') && Object.keys(results)[0] === 'published' &&
      results.published.info.copy === true &&
      results[candidate]?.info.copy === false, 'complete published and direct WebGL comparison required');
    requireEvidence(!c.mixed && !c.still && !c.pointer && !c.shadowSize &&
      ((c.count === 0 && c.trajectory === true) || (!c.trajectory && Number.isInteger(c.count) && c.count >= 1000)),
    'use the moving Machine trajectory or at least 1000 in-view instances');
    requireEvidence(c.detailed === (c.css.width >= 760) &&
      (c.detailed ? c.width >= 1280 && c.height >= 720 : c.width >= 780 && c.height >= 844) &&
      c.width >= c.css.width && c.height >= c.css.height && c.width * c.css.height === c.height * c.css.width,
    'full-size matching CSS and backing required');
    const n = c.samples * c.rounds;
    requireEvidence(n >= 112 && (c.count || n % poses === 0), 'need at least 112 serialized samples and complete trajectories');
    metrics.published = measure(results.published, c, results.published, probe);
    metrics.candidate = measure(results[candidate], c, results.published, probe);
  } catch (error) {
    reasons.push(error.message);
    return verdict;
  }
  const { stream: s, gpu } = metrics.candidate;
  if (gpu.p95 == null || metrics.published.gpu.p95 == null) {
    reasons.push('GPU timer unavailable, see observed fence timings');
    return verdict;
  }
  if (s.submitInterval.p95 > limits.interval95 || s.submitInterval.p99 > limits.interval99 ||
      s.submitInterval.worst > limits.longestGap) reasons.push('submission jitter');
  if (s.rolling60Intervals.worst > limits.rolling60) reasons.push('rolling cadence');
  if (s.drainIncludedPerFrame > limits.drainMean) reasons.push('drain-inclusive throughput');
  if (s.cpuToSubmit.p95 > budget || gpu.p95 > budget) reasons.push('CPU or GPU budget');
  if (s.rafToSubmit.p95 > limits.interval95 || s.rafToSubmit.worst > limits.longestGap) reasons.push('late submission');
  if (s.maxPending > limits.maxPending || s.fenceObservationAge.p95 > limits.observed95 ||
      s.fenceObservationAge.worst > limits.observedMax) reasons.push('queue or fence observation age');
  verdict.status = reasons.length ? 'miss' : 'pipeline-pass';
  return verdict;
}

// A 60 ms milestone is independent of the original 60 Hz test. Reuse its
// matched-run evidence checks, but never reuse the 16.67 ms pass counters.
export function gate60ms(report, candidate) {
  const verified = gate60(report, candidate);
  const verdict = { budgetMs: 60, status: 'inconclusive', candidate, reasons: [],
    p95Ms: {}, compositor: null, scanout: null };
  if (verified.status === 'inconclusive') return { ...verdict, reasons: verified.reasons };
  const { serialized, gpu, stream } = verified.metrics.candidate;
  const values = {
    completion: serialized.p95, gpu: gpu.p95, cpu: stream.cpuToSubmit.p95,
    submitInterval: stream.submitInterval.p95, observedAge: stream.fenceObservationAge.p95,
  };
  verdict.p95Ms = values;
  for (const [key, value] of Object.entries(values)) {
    if (value > verdict.budgetMs) verdict.reasons.push(key);
  }
  if (stream.drainIncludedPerFrame > verdict.budgetMs) verdict.reasons.push('drain-inclusive throughput');
  if (stream.maxPending > limits.maxPending) verdict.reasons.push('queue depth');
  verdict.status = verdict.reasons.length ? 'miss' : 'pipeline-pass';
  return verdict;
}
