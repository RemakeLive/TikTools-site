// Run serially against two production builds with the same sandboxed demo.
// Record the intervals between wave redraw starts. The original loop targets
// 30 Hz. This is neither draw duration nor confirmation of display.
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [out, a, b] = process.argv.slice(2);
if (!b) throw Error('Provide an output directory and two Spanish landing URLs');
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM,
  args: process.env.SOFTWARE ? ['--enable-unsafe-swiftshader'] : [],
});
const results = [];
const profiles = [
  { width: 1366, height: 800, dpr: 1 },
  { width: 390, height: 844, dpr: 3 },
];
try {
  for (const { width, height, dpr } of profiles) {
    for (const url of [a, b, b, a]) {
      const page = await browser.newPage({
        viewport: { width, height }, deviceScaleFactor: dpr, isMobile: dpr > 1, hasTouch: dpr > 1,
        reducedMotion: 'no-preference', locale: 'es-ES', colorScheme: 'dark',
      });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(() => {
        if (window !== top) return;
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          const ctx = original.call(this, type, ...args);
          if (type === '2d' && this.parentElement?.classList.contains('signal') && !window.wave) {
            const times = [];
            window.wave = times;
            const clear = ctx.clearRect;
            ctx.clearRect = function (...args) {
              times.push(performance.now());
              return clear.apply(ctx, args);
            };
          }
          return ctx;
        };
      });
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => window.wave?.length > 5);
      await page.evaluate(() => document.fonts.ready);
      for (const scene of width > 900 ? ['hero', 'boundary'] : ['hero']) {
        if (scene === 'boundary') await page.locator('.provider-console').evaluate(e => e.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.waitForTimeout(2200);
        const result = await page.evaluate(async () => {
          const canvas = document.querySelector('.signal canvas');
          const rect = canvas.getBoundingClientRect();
          window.wave.length = 0;
          await new Promise(resolve => setTimeout(resolve, 5000));
          const stamps = window.wave.slice();
          const gaps = stamps.slice(1).map((t, i) => t - stamps[i]).sort((x, y) => x - y);
          const ms = gaps.length ? [.5, .95, .99].map(q => +gaps[Math.ceil(q * gaps.length) - 1].toFixed(2)) : null;
          return { backing: [canvas.width, canvas.height], top: rect.top, y: scrollY, n: stamps.length, startIntervalsMs: ms, stamps };
        });
        const row = { browser: browser.version(), url, width, height, dpr, scene, ...result, errors };
        const { stamps, ...summary } = row;
        console.log(JSON.stringify(summary));
        results.push(row);
        await writeFile(join(out, 'waves.json'), JSON.stringify(results, null, 2));
        if (errors.length || result.n < 2) throw Error('Invalid run');
      }
      await page.close();
    }
  }
} finally { await browser.close(); }
