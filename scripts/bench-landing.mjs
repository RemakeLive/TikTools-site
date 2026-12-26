// Run with Node after building both revisions and serving dist/ under the configured base.
// Arguments: output directory, then one or more fully qualified landing URLs.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [, , out, ...urls] = process.argv;
if (!out || !urls.length) throw new Error('Expected an output directory and landing URL(s)');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: ['--enable-unsafe-swiftshader'],
});
const system = await browser.newBrowserCDPSession();
const cpu = async () => (await system.send('SystemInfo.getProcessInfo')).processInfo.reduce((sum, process) => sum + process.cpuTime, 0);
const pct = (values, p) => [...values].sort((a, b) => a - b)[Math.ceil(values.length * p) - 1];

async function run(url, mobile, prefix) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 };
  const page = await browser.newPage({ viewport, deviceScaleFactor: mobile ? 3 : 1,
    hasTouch: mobile, isMobile: mobile, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // A separate iframe app is outside the landing rendering workload.
  await page.route('**/*', route => route.request().isNavigationRequest() && route.request().frame() !== page.mainFrame() ? route.abort() : route.continue());
  const session = await page.context().newCDPSession(page);
  await session.send('Performance.enable');
  const task = async () => (await session.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value;
  await page.addInitScript(() => {
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    window.framesSeen = [];
    const context = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (...args) {
      const gl = context.apply(this, args);
      if (args[0] === 'webgl2' && gl) {
        const debug = gl.getExtension('WEBGL_debug_renderer_info');
        window.adapter = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
      }
      return gl;
    };
    CanvasRenderingContext2D.prototype.drawImage = function (...args) {
      const value = draw.apply(this, args);
      if (this.canvas.parentElement?.classList.contains('story-stage')) {
        window.framesSeen.push([performance.now(), this.canvas.width, this.canvas.height]);
      }
      return value;
    };
  });
  await page.goto(url);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const height = document.querySelector('.story-stage').clientHeight;
    const center = (innerHeight + (innerWidth < 900 ? height : 0)) / 2;
    window.stops = Array.from(document.querySelectorAll('.story-step'), el => {
      const rect = el.getBoundingClientRect();
      return rect.top + scrollY + rect.height / 2 - center;
    });
    scrollTo({ top: window.stops[0], behavior: 'instant' });
  });
  await page.waitForFunction(() => window.framesSeen.length > 0);
  const settle = () => page.waitForFunction(() => performance.now() - window.framesSeen.at(-1)[0] > 1100, null, { timeout: 45000 });
  await settle();
  const startCPU = await cpu(), startTask = await task();
  // Same series of scroll positions, independent of elapsed time. Include the cost of
  // submitting the canvas copy. This is not a measurement of panel scanout.
  const data = await page.evaluate(async () => {
    const raf = () => new Promise(resolve => requestAnimationFrame(resolve));
    window.framesSeen.length = 0;
    const timestamps = [];
    for (let i = 0; i <= 60; i++) {
      timestamps.push(await raf());
      const from = Math.floor(i / 12);
      scrollTo({ top: window.stops[from] + (window.stops[from + 1] - window.stops[from]) * (i % 12) / 12, behavior: 'instant' });
    }
    await raf();
    return { adapter: window.adapter, dpr: devicePixelRatio, paints: window.framesSeen, timestamps, width: document.querySelector('.story-stage').clientWidth };
  });
  const taskMs = 1000 * (await task() - startTask), cpuMs = 1000 * (await cpu() - startCPU);
  if (data.paints.length < 30) throw new Error('Too few 3D frames');
  const intervals = list => list.slice(1).map((n,i) => n - list[i]);
  const frames = intervals(data.timestamps), paints = intervals(data.paints.map(p => p[0]));
  const scales = data.paints.map(p => p[1] / data.width);
  await page.evaluate(() => scrollTo({ top: window.stops[2], behavior: 'instant' }));
  await page.waitForTimeout(450);
  await settle();
  const still = await page.locator('.story-stage canvas').evaluate(c => {
    const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let opaque = 0;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 200) opaque++;
    return { width: c.width, height: c.height, coverage: opaque / (c.width * c.height), png: c.toDataURL() };
  });
  if (still.coverage < .02 || errors.length) throw new Error(JSON.stringify({ coverage: still.coverage, errors }));
  await writeFile(join(out, prefix + '.png'), Buffer.from(still.png.split(',')[1], 'base64'));
  delete still.png;
  await page.screenshot({ path: join(out, prefix + '-viewport.png') });
  const result = { browser: browser.version(), url, viewport, mobile, adapter: data.adapter, dpr: data.dpr, still, taskMs, cpuMs,
    count: data.paints.length, frame50: pct(frames, .5), frame95: pct(frames, .95),
    paint50: pct(paints, .5), paint95: pct(paints, .95), scale50: pct(scales, .5), minScale: Math.min(...scales) };
  console.log(prefix, JSON.stringify(result));
  await writeFile(join(out, prefix + '.json'), JSON.stringify({ ...result, data }, null, 2));
  await page.close();
}
try {
  for (const mobile of [false, true]) {
    for (const [i, url] of urls.entries()) await run(url, mobile, (mobile ? 'phone' : 'desktop') + '-' + i);
  }
} finally { await browser.close(); }
