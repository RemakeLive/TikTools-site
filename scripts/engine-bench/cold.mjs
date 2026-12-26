#!/usr/bin/env node
// Run with "node scripts/engine-bench/cold.mjs" while the two local builds are served.
// --check validates the classifier without opening a browser or writing files.
// PROFILES=desktop,phone MODES=base,round2,direct,worker,visible,geometry,projected,webgpu,lean,swift,bitmap VIDEO=worker|all|off
// OUT=./engine-cold BASE_URL=... CANDIDATE_URL=... (loopback only)
import { observeAdapter } from './adapter.mjs';
import { chromium } from '@playwright/test';
import { softwareOptions } from '../../experiments/hardware/software.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const env = process.env,
  out = env.OUT || './engine-cold';
const base = env.BASE_URL || 'http://127.0.0.1:4420/TikTools-app/';
const target = env.CANDIDATE_URL || 'http://127.0.0.1:4421/TikTools-app/';
const worker = new URL(target);
worker.searchParams.set('engine', 'worker');
const direct = new URL(target);
direct.searchParams.set('engine', 'direct');
const visible = new URL(target);
visible.searchParams.set('engine', 'visible');
const urls = { base, direct: direct.href, worker: worker.href, visible: visible.href };
for (const name of ['projected', 'geometry', 'webgpu', 'lean', 'swift', 'bitmap']) {
  const route = new URL(target);
  route.searchParams.set('engine', name);
  urls[name] = route.href;
}
if (env.PREV_URL) {
  const route = new URL(env.PREV_URL);
  route.searchParams.set('engine', 'geometry');
  urls.round2 = route.href;
  route.searchParams.set('engine', 'lean');
  urls.previous = route.href;
}
const sources = {
  round2: 'visible-gl',
  previous: 'visible-gl',
  base: 'HTMLCanvasElement',
  direct: 'HTMLCanvasElement',
  worker: 'ImageBitmap',
  visible: 'visible-gl',
  geometry: 'visible-gl',
  lean: 'visible-gl',
  swift: 'visible-gl',
  bitmap: 'bitmap',
  projected: 'visible-gl',
  webgpu: 'visible-webgpu',
};
const profiles = (env.PROFILES || 'desktop,phone').split(',');
const modes = (env.MODES || 'base,direct,worker,visible').split(',');
const video = env.VIDEO || 'worker';
const deferredClips = [];
const json = (path, data) => writeFile(path, JSON.stringify(data, null, 2) + '\n');
const method = {
  softwareControl: env.SWIFTSHADER ? 'WebGL and WebGPU SwiftShader' :
    env.SYSTEM_COMPOSITOR ? 'System compositor, WebGL software fallback allowed' : 'WebGL SwiftShader',
  cold: 'Fresh headless process and temporary browser context, loopback page. OS caches are uncontrolled.',
  warm: 'Fresh tab in that context, HTTP cache enabled. Inspect transferSize for actual asset reuse.',
  scroll: 'After DOMContentLoaded, live story and document.fonts.ready, instant scroll to first story stop.',
  observation:
    'First matching PNG in the sampled compositor stream. Times use CDP frame swap epoch relative to document timeOrigin and scroll request. The stream can skip frames and adds overhead. Neither physical presentation nor uninstrumented latency is measured.',
  fallback:
    'If no stream frame qualifies, a later reference screenshot return provides a loose upper bound, stored separately.',
  detection:
    'UI-free part of story canvas. A visible reference and same-page canvas-hidden control are taken after timing. Compare RGB masks at CSS size. At least 35% of the reference mask must change from control and 20% match reference within 48 levels per channel.',
  iframe:
    'The original lazy demo and sandbox are preserved. Verify the actual app after timing by scrolling it into view.',
  clip: 'Silent post-measurement replay from a separate JPEG screencast at 24 fps with repeated or skipped samples according to timestamps. Do not use it for timing.',
};
const classify = String.raw`
import sys, io, json, base64
import numpy as np
from PIL import Image
arg=json.load(sys.stdin)
def read(s):
    return Image.open(io.BytesIO(base64.b64decode(s))).convert('RGB')
if arg.get("test"):
    width,height=390,844
    reference=Image.new("RGB",(width,height),"white")
    control=reference.copy()
    reference.paste("red",(100,120,220,260))
    inputs=[control, Image.new("RGB",(width,height),"black"),reference]
    area=[32,80,358,380]
else:
    reference=read(arg['reference'])
    width,height=reference.size
    control=read(arg['control'])
    assert control.size==reference.size
    inputs=(read(s) for s in arg["frames"])
    area=arg['area']
def pixels(im):
    if abs((im.width/im.height)/(width/height)-1) > .015:
        return None
    if im.size != (width,height):
        im=im.resize((width,height),Image.Resampling.BILINEAR)
    return np.asarray(im.crop(area),dtype=np.int16)
a=pixels(reference)
b=pixels(control)
def delta(x,y): return np.max(np.abs(x-y),axis=2)
mask=delta(a,b)>36
size=int(mask.sum())
assert size>max(100,mask.size*.002), "No meaningful Machine pixels in UI-free live canvas crop"
def measure(im):
    candidate=pixels(im)
    if candidate is None: return dict(match=False,error="aspect mismatch")
    changed=(delta(candidate,b)>36)
    overlap=int((mask & changed).sum())/size
    agreement=int((mask & changed & (delta(candidate,a)<=48)).sum())/size
    return dict(match=bool(overlap>=.35 and agreement>=.20),overlap=round(overlap,5),
                agreement=round(agreement,5),changed=int(changed.sum()),dimensions=im.size)
results=[measure(im) for im in inputs]
if arg.get("test"): assert [m["match"] for m in results]==[False,False,True]
print(json.dumps(dict(referencePixels=size,area=area,checks=results)))
`;
function checkPixels(input) {
  const result = spawnSync('python3', ['-B', '-c', classify], {
    input: JSON.stringify(input),
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
    env: { ...env, OPENBLAS_NUM_THREADS: '1', OMP_NUM_THREADS: '1' },
  });
  if (result.error || result.status !== 0) throw result.error || Error(result.stderr);
  return JSON.parse(result.stdout);
}
if (process.argv.includes('--check')) {
  console.log(checkPixels({ test: true }));
  process.exit(0);
}
if (profiles.some((p) => !['desktop', 'phone'].includes(p)) || modes.some((m) => !Object.hasOwn(urls, m)))
  throw Error('Invalid profile or mode');
for (const url of Object.values(urls)) {
  const u = new URL(url);
  if (u.protocol !== 'http:' || u.hostname !== '127.0.0.1') throw Error('Expected loopback HTTP builds');
}
await mkdir(out, { recursive: true });
await json(join(out, 'method.json'), method);

// Draw events identify the actual backend. They are never used as paint timestamps.
function observeBackend() {
  if (window !== top) return;
  const trace = (window.__captureStage = { draws: [], startup: [], stalls: [], fonts: [], packs: [], labels: [], probes: [] });
  // Observe the original font promise and worker payloads. Do not start
  // fetches early, modify the response, or block shader/model execution.
  const proto = Object.getPrototypeOf(document.fonts);
  const ready = Object.getOwnPropertyDescriptor(proto, 'ready');
  if (ready?.get && ready.configurable) Object.defineProperty(proto, 'ready', { ...ready, get() {
    const result = ready.get.call(this);
    if (!trace.draws.length && trace.fonts.length < 24) {
      const entry = { at: performance.now(), status: this.status };
      trace.fonts.push(entry);
      result.then(() => { entry.ready = performance.now(); });
    }
    return result;
  } });
  const send = Worker.prototype.postMessage;
  Worker.prototype.postMessage = function (message, ...args) {
    if (!trace.draws.length && typeof message === 'string' && /\/(machine|gifts)-.*\.bin$/.test(message)) {
      const record = { url: message, requested: performance.now() };
      trace.packs.push(record);
      this.addEventListener('message', event => {
        record.delivered = performance.now();
        record.decoded = !!event.data?.vertices && !!event.data?.indices;
      }, { once: true, capture: true });
    }
    return send.call(this, message, ...args);
  };
  const fill = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (...args) {
    if (!trace.draws.length && trace.labels.length < 16 && /public sans/i.test(this.font)) {
      trace.labels.push({ at: performance.now(), font: this.font, width: this.canvas.width,
        height: this.canvas.height, status: document.fonts.status });
    }
    return fill.apply(this, args);
  };
  // Only instrument synchronous setup calls. Do not force shader completion
  // or schedule a GL readback in order to observe initialization.
  for (const [proto, method] of [[HTMLCanvasElement.prototype, 'getContext'],
    ...['compileShader', 'linkProgram', 'getProgramParameter'].map(key => [WebGL2RenderingContext.prototype, key])]) {
    const original = proto[method];
    proto[method] = function (...args) {
      if (trace.draws.length || trace.startup.length >= 300 || (method === 'getContext' && !/^webgl2$|^webgpu$/.test(args[0]))) {
        return original.apply(this, args);
      }
      const at = performance.now();
      const result = original.apply(this, args);
      trace.startup.push({ method, at, elapsed: performance.now() - at,
        detail: method === 'getContext' ? args[0] : method === 'getProgramParameter' ? args[1] : undefined,
        result: result === undefined ? undefined : !!result, story: !!(this.canvas ?? this).parentElement?.classList.contains('story-stage') });
      return result;
    };
  }
  if (PerformanceObserver.supportedEntryTypes.includes('longtask')) {
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) if (!trace.draws.length || entry.startTime <= trace.draws[0].time)
        trace.stalls.push({ at: entry.startTime, elapsed: entry.duration });
    }).observe({ type: 'longtask', buffered: true });
  }
  // Measure only probes already issued by Studio. Adding a read here
  // would artificially drain the direct GL queue during the first paint.
  const probes = new WeakSet();
  for (const method of ['drawImage', 'getImageData']) {
    const original = CanvasRenderingContext2D.prototype[method];
    CanvasRenderingContext2D.prototype[method] = function (...args) {
      const c = this.canvas;
      if (c.width !== 48 || c.height !== 48 || trace.probes.length >= 16) return original.apply(this, args);
      if (method === 'drawImage' && args[0]?.parentElement?.classList.contains('story-stage')) probes.add(c);
      if (!probes.has(c)) return original.apply(this, args);
      const at = performance.now();
      const output = original.apply(this, args);
      trace.probes.push({ method, at, elapsed: performance.now() - at });
      return output;
    };
  }
  for (const method of ['readPixels', 'getBufferSubData']) {
    const proto = WebGL2RenderingContext.prototype;
    const original = proto[method];
    proto[method] = function (...args) {
      if (!this.canvas.parentElement?.classList.contains('story-stage') || trace.probes.length >= 16 ||
          (method === 'readPixels' ? args[3] !== 1 : args[0] !== this.PIXEL_PACK_BUFFER)) {
        return original.apply(this, args);
      }
      const at = performance.now();
      const output = original.apply(this, args);
      trace.probes.push({ method, at, elapsed: performance.now() - at });
      return output;
    };
  }
  function watch(proto, method) {
    if (!proto) return;
    const original = proto[method];
    proto[method] = function (...args) {
      const result = original.apply(this, args);
      const c = this.canvas;
      if (trace.draws.length < 5 && c?.parentElement?.classList.contains('story-stage')) {
        const source = method === 'drawImage' ? args[0].constructor.name
          : method === 'transferFromImageBitmap' ? 'bitmap'
          : method === 'getCurrentTexture' ? 'visible-webgpu' : 'visible-gl';
        trace.draws.push({ time: performance.now(), source, backing: [c.width, c.height] });
      }
      return result;
    };
  }
  watch(CanvasRenderingContext2D.prototype, 'drawImage');
  watch(globalThis.ImageBitmapRenderingContext?.prototype, 'transferFromImageBitmap');
  watch(WebGL2RenderingContext.prototype, 'drawElementsInstanced');
  watch(globalThis.GPUCanvasContext?.prototype, 'getCurrentTexture');
}

async function startCast(session, viewport, format) {
  const frames = [];
  const receive = ({ sessionId, data, metadata }) => {
    void session.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    if (frames.length < (format === 'png' ? 140 : 420)) {
      frames.push({ data, metadata, received: Date.now() });
    }
  };
  session.on('Page.screencastFrame', receive);
  await session.send('Page.startScreencast', {
    format,
    quality: 90,
    everyNthFrame: 1,
    maxWidth: viewport.width,
    maxHeight: viewport.height,
  });
  return async () => {
    await session.send('Page.stopScreencast');
    session.off('Page.screencastFrame', receive);
    return frames;
  };
}

async function recordClip(page, session, viewport, dir) {
  const stop = await startCast(session, viewport, 'jpeg');
  const duration = await page.evaluate(async () => {
    const start = performance.now();
    const steps = window.__captureStage.stops;
    while (true) {
      await new Promise(requestAnimationFrame);
      const t = Math.min(1, (performance.now() - start) / 5000) * 5;
      const i = Math.min(4, Math.floor(t));
      scrollTo({ top: steps[i] + (steps[i + 1] - steps[i]) * (t - i), behavior: 'instant' });
      if (t === 5) break;
    }
    return performance.now() - start;
  });
  await sleep(650);
  const frames = await stop();
  deferredClips.push({ dir, duration, frames });
}
async function encodeClip({ dir, duration, frames }) {
  const data = frames
    .filter((f) => Number.isFinite(f.metadata.timestamp))
    .sort((a, b) => a.metadata.timestamp - b.metadata.timestamp);
  if (data.length < 2) throw Error('Too few timestamped screencast frames for video');
  const offsets = data.map((f) => f.metadata.timestamp - data[0].metadata.timestamp);
  const cadence = 24,
    chunks = [];
  for (let n = 0, i = 0; n <= Math.ceil(cadence * offsets.at(-1)); n++) {
    while (i + 1 < data.length && offsets[i + 1] <= n / cadence) i++;
    chunks.push(Buffer.from(data[i].data, 'base64'));
  }
  const result = spawnSync(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      String(cadence),
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-an',
      '-vf',
      'pad=ceil(iw/2)*2:ceil(ih/2)*2',
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libx264',
      '-threads',
      '2',
      '-preset',
      'fast',
      '-crf',
      '19',
      '-movflags',
      '+faststart',
      join(dir, 'scroll.mp4'),
    ],
    { input: Buffer.concat(chunks), encoding: 'utf8' },
  );
  if (result.error || result.status !== 0) throw result.error || Error(result.stderr);
  await json(join(dir, 'video.json'), {
    durationMs: duration,
    frameOffsetsSec: offsets,
    cadence,
    frames: chunks.length,
    method: method.clip,
  });
}

async function visit(context, browser, profile, mode, pass, viewport) {
  const id = [profile, mode, pass].join('-'),
    dir = join(out, id);
  await mkdir(dir, { recursive: true });
  const page = await context.newPage();
  const workers = [],
    errors = [];
  page.on('worker', (w) => workers.push(w.url()));
  page.on('pageerror', (e) => errors.push(String(e)));
  const session = await context.newCDPSession(page);
  const result = { id, url: urls[mode], browser: browser.version(), viewport, workers, errors };
  try {
    await page.addInitScript(observeAdapter);
    await page.addInitScript(observeBackend);
    const response = await page.goto(urls[mode], { waitUntil: 'domcontentloaded' });
    if (!response?.ok()) throw Error('Landing response ' + response?.status());
    await page.locator('.story[data-mode="live"] .story-stage canvas').waitFor({ state: 'attached', timeout: 15000 });
    const stop = await startCast(session, viewport, 'png');
    const timing = await page.evaluate(async () => {
      await document.fonts.ready;
      const trace = window.__captureStage;
      const canvas = document.querySelector('.story-stage canvas');
      const center = (innerHeight + (innerWidth < 900 ? canvas.clientHeight : 0)) / 2;
      trace.stops = [...document.querySelectorAll('.story-step')].map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + scrollY + r.height / 2 - center;
      });
      const before = trace.draws.length,
        requested = performance.now();
      scrollTo({ top: trace.stops[0], behavior: 'instant' });
      return {
        origin: performance.timeOrigin,
        requested,
        before,
        scrollY,
        dpr: devicePixelRatio,
        viewport: [innerWidth, innerHeight],
        iframeBefore: document.querySelector('.landing-stage__window iframe')?.src,
      };
    });
    result.timing = timing;
    await page.waitForFunction(() => window.__captureStage.draws.length > 0, null, { timeout: 45000 });
    await sleep(800);
    const samples = await stop();
    const screenshot = async (name) => {
      const png = await page.screenshot({ type: 'png', scale: 'css', path: join(dir, name + '.png') });
      return png.toString('base64');
    };
    const reference = await screenshot('reference');
    const state = await page.evaluate(() => {
      const canvas = document.querySelector('.story[data-mode="live"] .story-stage canvas');
      if (!canvas) throw Error('Machine fell back to still images');
      const box = canvas.getBoundingClientRect();
      const resources = performance
        .getEntriesByType('resource')
        .filter((r) => /\/(machine|pictures|gifts|model-worker|render-worker|renderer|studio|trial|landing-backend)-[^/]+\.(js|bin)(\?|$)/.test(r.name))
        .map((r) => ({
          name: r.name,
          transferSize: r.transferSize,
          encodedBodySize: r.encodedBodySize,
          start: r.startTime,
          end: r.responseEnd,
        }));
      return {
        adapters: window.stageAdapters,
        observedBy: performance.now(),
        scrollY,
        rect: [box.left, box.top, box.width, box.height],
        draws: window.__captureStage.draws,
        startup: window.__captureStage.startup,
        fonts: window.__captureStage.fonts,
        packs: window.__captureStage.packs,
        labels: window.__captureStage.labels,
        probes: window.__captureStage.probes,
        stalls: window.__captureStage.stalls,
        backing: [canvas.width, canvas.height],
        resources,
        fcp: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      };
    });
    result.state = state;
    const canvas = page.locator('.story-stage canvas');
    // Negative control only after measurements. Retain all page layout and backgrounds.
    const style = await canvas.evaluate((c) => {
      const old = c.style.visibility;
      c.style.visibility = 'hidden';
      return old;
    });
    let control;
    try {
      control = await screenshot('hidden-control');
    } finally {
      await canvas.evaluate((c, old) => {
        c.style.visibility = old;
      }, style);
    }
    const [x, y, w, h] = state.rect;
    if (w < 100 || h < 100 || Math.abs(y) > 3 || Math.abs(state.scrollY - timing.scrollY) > 3)
      throw Error('Unstable geometry at first story stop');
    const area = [x + w * (profile === 'phone' ? 0.08 : 0.45), y + h * 0.2, x + w * 0.93, y + h * 0.92].map(Math.round);
    const usable = samples
      .filter(
        (f) => Number.isFinite(f.metadata.timestamp) && f.metadata.timestamp * 1000 >= timing.origin + timing.requested,
      )
      .sort((a, b) => a.metadata.timestamp - b.metadata.timestamp);
    const metrics = checkPixels({ reference, control, area, frames: usable.map((f) => f.data) });
    const timeline = usable.map((f, i) => {
      const fromNavigationMs = f.metadata.timestamp * 1000 - timing.origin;
      return {
        fromNavigationMs,
        fromScrollMs: fromNavigationMs - timing.requested,
        scrollY: f.metadata.scrollOffsetY,
        epoch: f.metadata.timestamp,
        received: f.received,
        ...metrics.checks[i],
      };
    });
    result.observation = { area, referencePixels: metrics.referencePixels, castCount: samples.length, timeline };
    const first = timeline.findIndex((f) => f.match);
    const actual = state.draws[0].source;
    result.backend = actual;
    if (first >= 0) {
      result.first = timeline[first];
      await writeFile(join(dir, 'first-observed.png'), Buffer.from(usable[first].data, 'base64'));
      if (first > 0) await writeFile(join(dir, 'prior-sample.png'), Buffer.from(usable[first - 1].data, 'base64'));
      if (result.first.fromNavigationMs < state.draws[0].time - 10)
        throw Error('Image match precedes first story draw. Inspect timing and evidence');
    } else {
      result.first = null;
      result.referenceUpperBoundMs = {
        fromNavigation: state.observedBy,
        fromScroll: state.observedBy - timing.requested,
      };
    }
    if (actual !== sources[mode]) throw Error('Unexpected graphics path ' + actual + ' for ' + mode);
    if (pass === 'warm' && (video === 'all' || video === mode)) await recordClip(page, session, viewport, dir);
    const iframe = page.locator('.landing-stage__window iframe');
    await page
      .locator('.landing-stage__window')
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await page
      .frameLocator('.landing-stage__window iframe')
      .locator('.app-layout')
      .waitFor({ state: 'visible', timeout: 20000 });
    result.iframe = await iframe.evaluate((el) => ({ src: el.src, sandbox: el.getAttribute('sandbox'), ready: true }));
    const flags = result.iframe.sandbox?.split(/\s+/) || [];
    if (!flags.includes('allow-scripts') || flags.includes('allow-same-origin')) throw Error('Unexpected demo sandbox');
    if (errors.length) throw Error('Page exceptions ' + errors.join(', '));
    if (!result.first) throw Error('No screencast match. Only the later reference screenshot is verified');
  } catch (e) {
    result.failure = String(e);
    process.exitCode = 1;
    await page.screenshot({ path: join(dir, 'failure.png'), timeout: 4000 }).catch(() => {});
  } finally {
    await page.close().catch(() => {});
    await json(join(dir, 'measurement.json'), result);
  }
  const summary = {
    id,
    backend: result.backend,
    fromNavigationMs: result.first?.fromNavigationMs,
    fromScrollMs: result.first?.fromScrollMs,
    referenceOnly: result.referenceUpperBoundMs,
    drawMs: result.state?.draws[0]?.time,
    iframe: result.iframe?.ready,
    failure: result.failure,
  };
  console.log(JSON.stringify(summary));
  return summary;
}

const summaries = [];
for (const profile of profiles) {
  const mobile = profile === 'phone';
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 };
  for (const mode of mobile ? [...modes].reverse() : modes) {
    const browser = await chromium.launch({
      executablePath: env.CHROMIUM || '/usr/bin/chromium',
      headless: true,
      args: env.SYSTEM_COMPOSITOR ? ['--enable-unsafe-swiftshader'] : ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
      ...softwareOptions(env.SWIFTSHADER),
    });
    try {
      const context = await browser.newContext({
        viewport,
        deviceScaleFactor: mobile ? 3 : 1,
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: 'no-preference',
        locale: mobile ? 'es-ES' : 'en-US',
      });
      for (const pass of ['cold', 'warm']) {
        summaries.push(await visit(context, browser, profile, mode, pass, viewport));
        await json(join(out, 'summary.json'), summaries);
      }
    } finally {
      await browser.close();
    }
  }
}
for (const clip of deferredClips) {
  try {
    await encodeClip(clip);
  } catch (e) {
    console.error('Video unavailable', clip.dir, String(e));
    process.exitCode = 1;
  }
}
