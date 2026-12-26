// Node + Playwright. Use loopback builds with a real, identical demo app in each.
import { softwareOptions } from '../../experiments/hardware/software.mjs';
import { observeAdapter } from './adapter.mjs';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { traceStage, summarizePoses, poseWindow } from './poses.mjs';
import { cpuDelta } from './metrics.mjs';
import { markers } from './markers.mjs';

const [out, ...urls] = process.argv.slice(2);
if (!urls.length || !out) throw Error('Expected output directory and landing URL(s)');
await mkdir(out, { recursive: true });
const duration = Number(process.env.DURATION || 6000);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--enable-unsafe-swiftshader'], ...softwareOptions(process.env.SWIFTSHADER) });
const system = await browser.newBrowserCDPSession();
const cpu = async () => (await system.send('SystemInfo.getProcessInfo')).processInfo;
function summary(values) {
  values.sort((a, b) => a - b);
  return [0.5, 0.95, 0.99].map((q) => values[Math.ceil(q * values.length) - 1] ?? null);
}
const gaps = (values) => summary(values.slice(1).map((value, i) => value - values[i]));

async function run(index, url, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 };
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: mobile ? 3 : 1,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: 'no-preference',
    locale: mobile ? 'es-ES' : 'en-US',
  });
  const errors = [],
    workers = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('worker', (w) => workers.push(w.url()));
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable');
  const metrics = async () =>
    Object.fromEntries((await session.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  await page.addInitScript(observeAdapter);
  await page.addInitScript(() => {
    if (window !== top) return;
    window.samples = [];
    const story = (canvas) => canvas.parentElement?.classList.contains('story-stage');
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      const start = performance.now();
      const ret = draw.apply(this, args);
      if (story(this.canvas)) {
        const t = performance.now();
        samples.push({
          t,
          copy: t - start,
          w: this.canvas.width,
          h: this.canvas.height,
          source: args[0].constructor.name,
          bitmap: [args[0].width, args[0].height],
        });
      }
      return ret;
    };
    // Direct paths never call drawImage. Sample at the end of this task,
    // after WebGL commands or the WebGPU command buffer have been submitted.
    const pending = new WeakSet();
    function watch(proto, method, source) {
      if (!proto) return;
      const original = proto[method];
      proto[method] = function (...args) {
        const ret = original.apply(this, args);
        const { canvas } = this;
        if (!pending.has(canvas) && story(canvas)) {
          pending.add(canvas);
          queueMicrotask(() => {
            pending.delete(canvas);
            samples.push({ t: performance.now(), w: canvas.width, h: canvas.height, source });
          });
        }
        return ret;
      };
    }
    watch(globalThis.ImageBitmapRenderingContext?.prototype, 'transferFromImageBitmap', 'bitmap');
    watch(WebGL2RenderingContext.prototype, 'drawElementsInstanced', 'visible-gl');
    watch(globalThis.GPUCanvasContext?.prototype, 'getCurrentTexture', 'visible-webgpu');
  });
  const first = async () => {
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.locator('.story-stage').waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      const height = document.querySelector('.story-stage').clientHeight;
      const center = (innerHeight + (innerWidth < 900 ? height : 0)) / 2;
      window.stops = Array.from(document.querySelectorAll('.story-step'), (el) => {
        const rect = el.getBoundingClientRect();
        return rect.top + scrollY + rect.height / 2 - center;
      });
      history.scrollRestoration = 'manual';
      window.requested = performance.now();
      scrollTo({ top: stops[0], behavior: 'instant' });
    });
    await page.waitForFunction(() => samples.some((s) => s.t >= requested));
    return page.evaluate(() => {
      const first = samples.find((s) => s.t >= requested);
      return {
        first,
        fromScroll: first.t - requested,
        fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      };
    });
  };
  const cold = await first();
  const warm = await first();
  const settle = () => page.waitForFunction(() => samples.length && performance.now() - samples.at(-1).t > 1000, undefined, { timeout: 60000 });
  await settle();
  await page
    .locator('.landing-stage__window iframe')
    .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await page.frameLocator('.landing-stage__window iframe').locator('.app-layout').waitFor({ state: 'visible' });
  const sandbox = await page.locator('.landing-stage__window iframe').getAttribute('sandbox');
  if (!sandbox.includes('allow-scripts') || sandbox.includes('allow-same-origin'))
    throw Error('Unexpected demo sandbox');
  await page.evaluate(() => {
    samples.length = 0;
    scrollTo({ top: stops[0], behavior: 'instant' });
  });
  await settle();
  await page.evaluate(traceStage);
  const startCPU = await cpu(),
    before = await metrics();
  const trace = await page.evaluate(async (duration) => {
    const raf = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const stage = document.querySelector('.story-stage');
    const width = stage.clientWidth,
      height = stage.clientHeight;
    const timestamps = [],
      positions = [];
    samples.length = 0;
    const start = performance.now();
    for (;;) {
      await raf();
      const now = performance.now();
      const progress = Math.min(1, (now - start) / duration) * 5;
      const i = Math.min(4, Math.floor(progress));
      const top = stops[i] + (stops[i + 1] - stops[i]) * (progress - i);
      scrollTo({ top, behavior: 'instant' });
      timestamps.push(now);
      positions.push(top);
      if (progress === 5) break;
    }
    // Snapshot these records in the same task as the final scroll. A worker
    // reply during a long animation tail must not change the measured counts.
    const end = performance.now();
    return {
      start,
      end,
      elapsed: end - start,
      adapters: window.stageAdapters,
      policy: window.stagePolicy,
      poses: window.poseRecords.filter(p => p.offered >= start && p.offered <= end),
      timestamps,
      positions,
      samples,
      width,
      height,
      dpr: devicePixelRatio,
    };
  }, duration);
  const after = await metrics(),
    cpuMs = cpuDelta(startCPU, await cpu());
  const { samples, timestamps, width } = trace;
  if (samples.length < 2 || errors.length) throw Error(JSON.stringify({ errors, frames: samples.length }));
  const id = (mobile ? 'phone-' : 'desktop-') + index;
  const result = {
    id,
    browser: browser.version(),
    adapters: trace.adapters,
    policy: trace.policy,
    softwareControl: process.env.SWIFTSHADER ? 'WebGL and WebGPU SwiftShader' : 'System compositor, WebGL software fallback allowed',
    viewport,
    url,
    sandbox,
    sources: [...new Set(samples.map(s => s.source))],
    bitmapFallback: new URL(url).searchParams.get('engine') === 'bitmap' && !samples.some(s => s.source === 'bitmap'),
    webgpuFallback: new URL(url).searchParams.get('engine') === 'webgpu' && !samples.some(s => s.source === 'visible-webgpu'),
    cold,
    warm,
    workers,
    errors,
    duration,
    elapsed: trace.elapsed,
    poses: summarizePoses(trace.poses, trace.end),
    window: poseWindow(trace, duration),
    frames: samples.length,
    raf: gaps(timestamps),
    stage: gaps(samples.map((s) => s.t)),
    copy: summary(samples.map((s) => s.copy).filter(Number.isFinite)),
    scale: summary(samples.map((s) => s.w / width)),
    taskMs: 1000 * (after.TaskDuration - before.TaskDuration),
    cpuMs,
    heap: after.JSHeapUsedSize,
  };
  console.log(id, JSON.stringify(result));
  await writeFile(join(out, id + '.json'), JSON.stringify({ ...result, trace }, null, 2));
  const finish = await page.evaluate(() => performance.now());
  // Return to a common resting pose outside the measured interval.
  await page.evaluate(() => {
    samples.length = 0;
    scrollTo({ top: stops[2], behavior: 'instant' });
  });
  await page.waitForFunction(() => samples.length && window.restState()?.verified, undefined, { timeout: 60000 });
  result.rest = await page.evaluate(() => window.restState());
  result.settleMs = result.rest?.verified ? (await page.evaluate(() => samples.at(-1).t)) - finish : null;
  await page.screenshot({ path: join(out, id + '.png') });
  await writeFile(join(out, id + '.json'), JSON.stringify({ ...result, trace }, null, 2));
  if (process.env.MARKERS) await markers(page, session, viewport, duration, result.sources[0], out, id);
  if (process.env.SAMPLED) {
    // Separate, intentionally intrusive compositor samples. Each PNG is
    // bracketed by two JS observations. Neither is a hardware scanout ID.
    const bracket = () => page.evaluate(() => ({
      time: performance.now(), progress: window.sampleProgress, y: scrollY,
      id: poseRecords.findLast(p => p.submitted !== undefined)?.id,
    }));
    const captures = [];
    await page.evaluate(() => {
      const start = window.sampleStart = performance.now();
      const animate = () => {
        const p = window.sampleProgress = Math.min(5, (performance.now() - start) / 1200);
        const i = Math.min(4, Math.floor(p));
        scrollTo({ top: stops[i] + (stops[i + 1] - stops[i]) * (p - i), behavior: 'instant' });
        if (p < 5) requestAnimationFrame(animate);
      };
      animate();
    });
    for (let i = 0; i < 8; i++) {
      await page.evaluate(i => new Promise(resolve => {
        setTimeout(resolve, Math.max(0, sampleStart + 6000 * i / 7 - performance.now()));
      }), i);
      const before = await bracket();
      const file = id + '-compositor-' + i + '.png';
      await page.screenshot({ path: join(out, file) });
      captures.push({ before, after: await bracket(), file });
    }
    await writeFile(join(out, id + '-compositor.json'), JSON.stringify({ captures, poses: await page.evaluate(() => poseRecords) }, null, 2));
  }
  await page.close();
}
try {
  for (const mobile of process.env.DESKTOP_ONLY ? [false] : process.env.PHONE_ONLY ? [true] : [false, true]) {
    const indices = urls.map((_, i) => i);
    for (const i of mobile ? indices.reverse() : indices) {
      try {
        await run(i, urls[i], mobile);
      } catch (error) {
        console.error(urls[i], mobile, error);
        process.exitCode = 1;
        for (const context of browser.contexts()) await context.close();
      }
    }
  }
} finally {
  await browser.close();
}
