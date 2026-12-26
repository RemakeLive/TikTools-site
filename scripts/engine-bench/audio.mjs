import { softwareOptions } from '../../experiments/hardware/software.mjs';
import { chromium } from '@playwright/test';
import { writeFile, mkdir } from 'node:fs/promises';
const out = process.argv[2];
const mode = process.env.ENGINE || 'worker';
if (!['worker', 'geometry', 'webgpu', 'swift', 'lean', 'bitmap'].includes(mode)) throw Error('Invalid engine');
if (!out || process.argv.length < 4) throw Error('Expected output directory and local port(s)');
await mkdir(out, { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--enable-unsafe-swiftshader'], ...softwareOptions(process.env.SWIFTSHADER) });
try {
  const mobile = true;
  for (const port of process.argv.slice(3)) {
    if (!/^\d+$/.test(port)) throw Error('Expected a loopback port');
    const name = 'phone-' + port,
      url = 'http://127.0.0.1:' + port + '/TikTools-app/landing/es/?engine=' + mode;
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: 'no-preference',
    });
    p.on('pageerror', (e) => console.error(e));
    // Force the full scene set on software for functional coverage only.
    await p.route('**/render-worker-*.js', async (route) => {
      const response = await route.fetch();
      const shim =
        'const real=WebGL2RenderingContext.prototype.getParameter; WebGL2RenderingContext.prototype.getParameter=function(k){const v=real.call(this,k);return typeof v==="string"?"Graphics card":v;};';
      await route.fulfill({ response, body: shim + (await response.text()) });
    });
    await p.addInitScript((mode) => {
      if (mode === 'webgpu' && globalThis.GPUAdapter) {
        // Exercise the non-story scenes that software mode normally omits.
        // This affects only the adapter policy in this functional test. The
        // browser still uses the same software Vulkan device and limits.
        const proto = GPUAdapter.prototype;
        Object.defineProperty(proto, 'info', { configurable: true, get: () => ({ vendor: 'full-scene test' }) });
        if ('isFallbackAdapter' in proto) Object.defineProperty(proto, 'isFallbackAdapter', { configurable: true, get: () => false });
      }
      const get = WebGL2RenderingContext.prototype.getParameter;
      WebGL2RenderingContext.prototype.getParameter = function (key) {
        const v = get.call(this, key);
        return typeof v === 'string' ? 'Graphics card' : v;
      };
      window.events = [];
      window.paints = [];
      window.touches = [];
      window.cues = [];
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (...args) {
        const v = connect.apply(this, args);
        if (!window.rec && args[0] === this.context.destination && this.context instanceof AudioContext) {
          window.ctx = this.context;
          const stream = ctx.createMediaStreamDestination();
          connect.call(this, stream);
          window.rec = new MediaRecorder(stream.stream);
          window.chunks = [];
          rec.ondataavailable = (e) => chunks.push(e.data);
        }
        return v;
      };
      const coinBuffers = new WeakSet();
      const owners = new WeakMap();
      const names = new Set(['penny', 'nickel', 'edge', 'silver', 'heavy']);
      const set = Map.prototype.set;
      Map.prototype.set = function (key, value) {
        if (names.has(key) && value instanceof AudioBuffer) coinBuffers.add(value);
        if (key instanceof AudioBufferSourceNode && typeof value?.scene === 'string') owners.set(key, value.scene);
        return set.call(this, key, value);
      };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        start.apply(this, args);
        if (this.context instanceof AudioContext && coinBuffers.has(this.buffer)) {
          const c = this.context;
          events.push({
            scene: owners.get(this) ?? 'unknown',
            sameMixer: c === ctx,
            at: performance.now(),
            time: c.currentTime,
            when: args[0] ?? c.currentTime,
            duration: this.buffer.duration,
            rate: this.playbackRate.value,
            paint: paints.length,
          });
        }
      };
      const draw = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (...args) {
        const result = draw.apply(this, args);
        if (this.canvas.parentElement?.classList.contains('coins-stage'))
          paints.push({
            at: performance.now(),
            time: window.ctx?.currentTime,
            width: this.canvas.width,
            height: this.canvas.height,
            source: args[0].constructor.name,
          });
        return result;
      };
      // In a direct renderer the last GL draw or GPUQueue.submit replaces the 2D copy.
      let current, output;
      function submitted(canvas, source) {
        if (!canvas?.parentElement?.classList.contains('coins-stage')) return;
        if (!current) {
          current = { source, width: canvas.width, height: canvas.height };
          paints.push(current);
          queueMicrotask(() => { current = undefined; });
        }
        current.at = performance.now();
        current.time = window.ctx?.currentTime;
      }
      if (globalThis.ImageBitmapRenderingContext) {
        const proto = ImageBitmapRenderingContext.prototype;
        const transfer = proto.transferFromImageBitmap;
        proto.transferFromImageBitmap = function (image) {
          const result = transfer.call(this, image);
          submitted(this.canvas, 'bitmap');
          return result;
        };
      }
      const gl = WebGL2RenderingContext.prototype;
      for (const method of ['drawElementsInstanced', 'drawArrays']) {
        const call = gl[method];
        gl[method] = function (...args) {
          const result = call.apply(this, args);
          submitted(this.canvas, 'visible-gl');
          return result;
        };
      }
      if (globalThis.GPUCanvasContext && globalThis.GPUQueue) {
        const proto = GPUCanvasContext.prototype;
        const acquire = proto.getCurrentTexture;
        proto.getCurrentTexture = function () { output = this.canvas; return acquire.call(this); };
        const submit = GPUQueue.prototype.submit;
        GPUQueue.prototype.submit = function (...args) {
          const result = submit.apply(this, args);
          submitted(output, 'visible-webgpu');
          output = undefined;
          return result;
        };
      }
    }, mode);
    await p.goto(url);
    await p.locator('.coins-stage').evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await p.waitForFunction(
      () =>
        window.paints.length > 2 &&
        window.paints.at(-1).width ===
          Math.round(document.querySelector('.coins-stage canvas').clientWidth * devicePixelRatio) &&
        performance.now() - window.paints.at(-1).at > 1800,
      null,
      { timeout: 90000 },
    );
    await p.locator('.landing-sound-toggle').click();
    await p.waitForSelector('.landing-sound-toggle[aria-pressed=true]');
    await p.locator('.coins-stage').evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
    await p.waitForTimeout(500);
    await p.evaluate(async () => {
      const path = performance.getEntriesByType('resource').find((e) => /\/coins-[^/]+\.js$/.test(e.name)).name;
      const proto = (await import(path)).CoinStacks.prototype;
      const update = proto.update;
      const wrapped = new WeakSet();
      proto.update = function (...args) {
        if (!wrapped.has(this)) {
          wrapped.add(this);
          const callback = this.onContact;
          this.onContact = (at) => {
            cues.push({ ...at, time: ctx.currentTime, frame: paints.length });
            callback.call(this, at);
          };
        }
        const high = this.coins.filter((c) => c.level === 2 && c.height > c.level * 6.38 && !c.leaving);
        const value = update.apply(this, args);
        if (value === 'rest' && this.coins.length === 30) window.lastPaint = paints.length;
        for (const c of high)
          if (c.height === c.level * 6.38)
            touches.push({ time: ctx.currentTime, at: performance.now(), stack: c.stack, frame: paints.length });

        return value;
      };
      events.length = paints.length = 0;
      rec.start();
    });
    await p.locator('.point-example input').first().fill('3');
    await p.waitForFunction(
      () => paints.length > window.lastPaint && performance.now() - paints.at(-1).at > 850,
      null,
      { timeout: 90000 },
    );
    let data = await p.evaluate(async () => {
      const blob = await new Promise((resolve) => {
        rec.onstop = () => resolve(new Blob(chunks));
        rec.stop();
      });
      const audio = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
      const audioLatency = 0.006 + ctx.baseLatency + ctx.outputLatency;
      return { events, paints, cues, touches, audioLatency, audio };
    });
    await writeFile(out + '/' + name + '.webm', Buffer.from(data.audio.split(',')[1], 'base64'));
    delete data.audio;
    const expected = mode === 'bitmap' ? 'bitmap' : mode === 'webgpu' ? 'visible-webgpu' : ['geometry', 'swift', 'lean'].includes(mode) ? 'visible-gl' : null;
    if (expected && (!data.paints.length || !data.paints.every(p => p.source === expected))) throw Error('Unexpected presentation path');
    const timing = data.touches.map((t) => {
      const voice = t.stack + 4;
      const i = data.cues.findIndex((c) => c.voice === voice && !c.seen);
      if (i < 0) return { missing: true };
      data.cues[i].seen = true;
      const play = data.events[i].when + data.audioLatency;
      return {
        stack: t.stack,
        frame: t.frame,
        startPaint: data.events[i].paint,
        cueFrame: data.cues[i].frame,
        simulationMs: 1000 * (play - t.time),
        copyMs: 1000 * (play - data.paints[t.frame].time),
        wallCopyMs:
          data.events[i].at +
          1000 * (data.events[i].when - data.events[i].time + data.audioLatency) -
          data.paints[t.frame].at,
      };
    });
    let pct = (key, q) => timing.map((o) => Math.abs(o[key])).sort((a, b) => a - b)[Math.ceil(q * timing.length) - 1];
    console.log(name, {
      touches: timing.length,
      cues: data.cues.length,
      starts: data.events.length,
      latency: data.audioLatency,
      sim50: pct('simulationMs', 0.5),
      sim95: pct('simulationMs', 0.95),
      copy50: pct('copyMs', 0.5),
      copy95: pct('copyMs', 0.95),
      wall50: pct('wallCopyMs', 0.5),
      wall95: pct('wallCopyMs', 0.95),
      mixer: data.events.every((e) => e.sameMixer),
      pitches: new Set(data.events.map((e) => e.rate)).size,
      durations: new Set(data.events.map((e) => e.duration)).size,
    });
    await writeFile(
      out + '/' + name + '.json',
      JSON.stringify(
        {
          url,
          browser: b.version(),
          forcedLive: true,
          mode,
          softwareControl: !!process.env.SWIFTSHADER,
          viewport: p.viewportSize(),
          dpr: mobile ? 3 : 1,
          timing,
          ...data,
        },
        null,
        2,
      ),
    );
    // A pit hit can use the same buffer as a points strike. Keep the raw
    // events for diagnosis and reject a contaminated measurement.
    if (data.events.some(event => event.scene !== 'points')) throw Error('Unexpected coin scene during points capture');
    await p.close();
    if (
      !timing.length ||
      timing.some((t) => t.missing) ||
      data.events.length !== timing.length ||
      data.cues.length !== timing.length
    )
      throw Error('Mismatched impacts and audio events');
  }
} finally {
  await b.close();
}
