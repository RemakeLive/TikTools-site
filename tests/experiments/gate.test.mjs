import { expect, test } from 'bun:test';
import { gate60, gate60ms, stream60 } from '../../experiments/hardware/gate.mjs';
import { requireAdapter } from '../../experiments/hardware/software.mjs';

const adapter = 'ANGLE (Intel, Intel(R) Iris Xe Graphics, Vulkan)';
const budget = 1000 / 60;
function trial(count = 0) {
  const samples = 14, rounds = 8, n = samples * rounds, gateFrames = 672;
  const config = { count, trajectory: !count, detailed: true, width: 1366, height: 768,
    css: { width: 1366, height: 768 }, samples, rounds, gateFrames };
  const image = { visible: 10000, mae: 0, outliers: 0, silhouetteIoU: 1 };
  const target = i => count ? i : i < 28 ? 'scroll-' + i : i < 42 ? 'pointer-' + (i - 28) : 'gift-' + (i - 42);
  function result(copy) {
    return {
      info: { adapter, copy, lightweight: false, multisampled: true, effectiveSamples: 4, samples: 4, shadowSize: 2048,
        timer: true, backing: [1366, 768], motion: !copy && count ? 'transform-feedback' : undefined },
      frames: Array.from({ length: n }, (_, i) => ({
        index: i, target: target(count ? i : i % 56), still: false,
        elapsed: 10, update: 1, submission: 2, present: copy ? .5 : 0, gpu: { total: 5 }, drawCalls: 2,
        colorCount: count || 20, colorTriangles: count * 120 || 25000, shadowCount: count || 12, shadowTriangles: count * 120 || 20000,
        computeCount: count, computeCalls: 1,
      })),
      images: Array.from({ length: count ? 8 : 56 }, (_, i) => {
        const index = count ? Math.round(i * (gateFrames - 1) / 7) : i;
        return { ...image, index, target: target(index), copy: copy ? { ...image } : undefined,
          visibility: { samples: 1, submitted: count || 20, covered: count || 11, pixels: 10000 } };
      }),
      stream60: { frames: Array.from({ length: gateFrames }, (_, id) => {
        const raf = id * budget;
        const pose = count ? id : id % 56;
        return { id, pose, target: target(pose), raf, start: raf + 1, submitted: raf + 3, observed: raf + budget + .5 };
      }) },
    };
  }
  return { config, requireGPU: true, softwareControl: 'system', probe: { adapter }, warnings: [], failures: [],
    versions: { published: '2ab2c3ebed240308aa95cea50b864a310b9c0a14', candidate: 'a'.repeat(40), dirty: false },
    results: { published: result(true), [count ? 'stream' : 'swift']: result(false) } };
}

test('success only describes measured pipeline evidence, never a display or a software driver', () => {
  const report = trial();
  const gate = gate60(report, 'swift');
  expect(gate).toMatchObject({ status: 'pipeline-pass', compositor: null, scanout: null, reasons: [] });
  expect(gate.metrics.candidate.stream.submitInterval).toMatchObject({ n: 671, overBudget: 0 });
  expect(gate.metrics.published.stream.maxPending).toBe(1);
  expect(gate.metrics.candidate.stream.rolling60Intervals.worst).toBeCloseTo(1000);
  expect(gate.metrics.candidate.stream.cpuToSubmit.p95).toBeCloseTo(2);
  expect(gate.metrics.candidate.stream.fenceObservationAge.p95).toBeCloseTo(budget - .5);
  expect(gate.metrics.candidate.serialized.p95).toBe(10);
  expect(gate.metrics.candidate.gpu.p95).toBe(5);
  // Disjoint queries and absent timer support are separate cases.
  for (const f of report.results.swift.frames) f.gpu = null;
  expect(gate60(report, 'swift').status).toBe('inconclusive');
  report.results.swift.info.timer = false;
  expect(gate60(report, 'swift').status).toBe('inconclusive');
  expect(gate60(report, 'swift').metrics.candidate.gpu.p95).toBeNull();
});

test('masked, software or contradictory adapters and unprobed reports cannot pass', () => {
  for (const name of [' WebKit WebGL ', 'WebGL 2.0', 'Mozilla', 'Mesa', 'ANGLE (Google, Vulkan)',
    'Apple GPU', 'Virtual Radeon', 'Intel Iris (WARP)', 'NVIDIA GeForce llvmpipe', 'Radeon SwiftShader']) {
    expect(() => requireAdapter('gl', { adapter: name })).toThrow('Hardware not verified');
  }
  for (const name of [adapter, 'Apple M2 Pro', 'Mali-G78', 'Adreno (TM) 730', 'NVIDIA GeForce GTX 960', 'AMD Radeon RX 6600']) {
    expect(() => requireAdapter('gl', { adapter: name })).not.toThrow();
  }
  for (const mutate of [
    r => delete r.probe, r => r.requireGPU = false, r => r.softwareControl = 'WebGL SwiftShader',
    r => r.versions.dirty = true, r => r.results.published.info.adapter = 'Apple M2',
    r => r.results.swift.info.lightweight = true, r => r.warnings.push('missing shader'),
  ]) {
    const report = trial();
    mutate(report);
    expect(gate60(report, 'swift').status).toBe('inconclusive');
  }
});

test('wrong workload, low resolution, missing poses, stale IDs or empty visual evidence cannot pass', () => {
  for (const mutate of [
    r => r.config.trajectory = false, r => r.config.mixed = true, r => r.config.still = true,
    r => r.config.shadowSize = 512, r => r.results.swift.info.shadowSize = 1024,
    r => r.results.swift.info.samples = 2, r => r.results.swift.info.backing = [544, 306],
    r => r.results.swift.frames[4].colorTriangles--, r => r.results.swift.frames[4].shadowTriangles--,
    r => r.results.swift.frames[8].gpu = null,
    r => r.results.published.images.pop(), r => r.results.swift.images[25].mae = 1,
    r => r.results.published.images[41].copy.visible = 0,
    r => r.results.swift.frames[50].target = 'pointer-1', r => r.results.swift.frames[50].drawCalls = 0,
    r => r.results.swift.stream60.frames[51].id = 52, r => r.results.swift.stream60.frames[51].target = 'gift-8',
    r => r.results.swift.stream60.frames[51].observed = NaN, r => r.results.swift.stream60.frames.pop(),
    r => r.results.swift.stream60.stopped = 'backlog',
    r => { for (const f of r.results.swift.stream60.frames) for (const k of ['raf','start','submitted','observed']) f[k] /= 2; },
  ]) {
    const report = trial();
    mutate(report);
    expect(gate60(report, 'swift').status).toBe('inconclusive');
  }
});

test('full-grid acceptance requires actual GPU motion, both passes, and matching pixel coverage', () => {
  expect(gate60(trial(1000), 'stream').status).toBe('pipeline-pass');
  const extreme = trial(100_000);
  for (const result of Object.values(extreme.results)) for (const im of result.images) im.visibility.covered = 1;
  expect(gate60(extreme, 'stream').status).toBe('inconclusive');
  for (const mutate of [
    r => r.results.stream.info.motion = 'cpu-fallback', r => r.results.stream.frames[0].computeCalls = 0,
    r => r.results.stream.frames[7].computeCount--, r => r.results.stream.frames[3].colorCount--,
    r => r.results.published.frames[13].shadowCount--, r => r.results.stream.images[6].visibility.covered--,
    r => delete r.results.stream.images[0].visibility,
    r => r.results.stream.frames[2].colorTriangles--, r => r.results.stream.frames[10].shadowTriangles = 0,
    r => r.results.stream.images[7].index = 111,
  ]) {
    const report = trial(1000);
    mutate(report);
    expect(gate60(report, 'stream').status).toBe('inconclusive');
  }
});

test('the worst rolling second catches one local pause even with apparently excellent p99', () => {
  const report = trial();
  for (const f of report.results.swift.stream60.frames.slice(370)) {
    for (const k of ['raf', 'start', 'submitted', 'observed']) f[k] += 12;
  }
  const gate = gate60(report, 'swift');
  expect(gate.metrics.candidate.stream.submitInterval.p99).toBeCloseTo(budget);
  expect(gate.status).toBe('miss');
  expect(gate.reasons).toContain('rolling cadence');
});

test('smooth rAF alone cannot mask queued work, expensive GPU draws, or delayed submission', () => {
  const report = trial();
  for (const f of report.results.swift.stream60.frames) {
    f.start += 20;
    f.submitted += 20;
    f.observed += 2 * budget + 20;
  }
  for (const f of report.results.swift.frames) f.gpu.total = 18;
  const gate = gate60(report, 'swift');
  expect(gate.metrics.candidate.stream.rafInterval.p95).toBeCloseTo(budget);
  expect(gate.metrics.candidate.stream.maxPending).toBe(3);
  expect(gate.status).toBe('miss');
  expect(gate.reasons).toContain('queue or fence observation age');
  expect(gate.reasons).toContain('late submission');
  expect(gate.reasons).toContain('CPU or GPU budget');
});

test('polls in a later rAF with timeout zero, caps a blocked queue, and releases every fence', async () => {
  const previous = globalThis.requestAnimationFrame;
  let tick = 0, created = 0, released = 0, stalled = false;
  globalThis.requestAnimationFrame = fn => fn(++tick);
  const stage = {
    info: { adapter },
    gl: {
      SYNC_GPU_COMMANDS_COMPLETE: 7, CONDITION_SATISFIED: 1, TIMEOUT_EXPIRED: 2, NO_ERROR: 0,
      fenceSync() { created++; return { tick }; },
      clientWaitSync(sync, flags, timeout) {
        expect(sync.tick).toBeLessThan(tick);
        expect([flags, timeout]).toEqual([0, 0]);
        return stalled ? 2 : 1;
      },
      flush() {}, deleteSync() { released++; }, isContextLost: () => false, getError: () => 0,
    },
    run: async index => index,
  };
  const run = () => stream60(stage, { count: 1000, gateFrames: 15 }, () => {});
  try {
    const ok = await run();
    expect(ok.frames.length).toBe(15);
    expect(ok.frames.at(-1).observed).toBeNumber();
    expect(released).toBe(created);
    stalled = true;
    expect((await run()).stopped).toBe('backlog');
    expect(created).toBe(23);
    expect(released).toBe(created);
    stage.run = async () => { if (created > 24) throw Error('abort'); };
    await expect(run()).rejects.toThrow('abort');
    expect(released).toBe(created);
  } finally {
    if (previous) globalThis.requestAnimationFrame = previous;
    else delete globalThis.requestAnimationFrame;
  }
});

test('60 ms and 60 Hz are independent and use the same evidence checks', () => {
  const report = trial();
  for (const f of report.results.swift.frames) {
    f.elapsed = 60;
    f.gpu.total = 35;
  }
  expect(gate60(report, 'swift').status).toBe('miss');
  expect(gate60ms(report, 'swift')).toMatchObject({ status: 'pipeline-pass', budgetMs: 60,
    p95Ms: { completion: 60 }, compositor: null, scanout: null });
  for (const f of report.results.swift.frames.slice(0, 6)) f.elapsed = 60.01;
  expect(gate60ms(report, 'swift')).toMatchObject({ status: 'miss', reasons: ['completion'] });
  report.results.swift.images.pop();
  expect(gate60ms(report, 'swift').status).toBe('inconclusive');
  const software = trial();
  software.probe.adapter = 'Google SwiftShader';
  expect(gate60ms(software, 'swift').status).toBe('inconclusive');
});
