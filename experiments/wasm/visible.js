import { chromium } from '@playwright/test';
import { parseArgs } from 'node:util';
import { mkdirSync, writeFileSync } from 'node:fs';
import { timings } from '../../scripts/engine-bench/metrics.mjs';

const { values } = parseArgs({ options: {
  count: { type: 'string', default: '64' }, samples: { type: 'string', default: '20' },
  mixed: { type: 'boolean' }, reverse: { type: 'boolean' }, software: { type: 'boolean' }, out: { type: 'string' },
} });
const count = Number(values.count), samples = Number(values.samples);
if (!Number.isInteger(count) || count < 1 || count > 100000 || !Number.isInteger(samples) || samples < 4 || samples % 2) {
  throw Error('Expected --count 1..100000 and even --samples >= 4');
}
if (values.out) mkdirSync(values.out);
const path = import.meta.dir;
const js = await Bun.build({ entrypoints: [path + '/visible-browser.js'], target: 'browser', format: 'iife' });
if (!js.success) throw new AggregateError(js.logs);
const gifts = Buffer.from(Bun.gunzipSync(await Bun.file(path + '/../../landing/src/stage/models/gifts.bin').arrayBuffer()));
const binary = Buffer.from(await Bun.file(path + '/stream.wasm').arrayBuffer());
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH,
  args: values.software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] });
try {
  const page = await browser.newPage();
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://localhost') return route.abort();
    if (url.pathname === '/stream.wasm') return route.fulfill({ body: binary });
    if (url.pathname === '/gifts.bin') return route.fulfill({ body: gifts });
    if (url.pathname !== '/') return route.abort();
    return route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><body>', headers: {
      'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp',
    } });
  });
  await page.goto('http://localhost');
  await page.addScriptTag({ content: await js.outputs[0].text() });
  const mixed = !!values.mixed;
  const env = await page.evaluate(args => window.setup(args), { count, mixed });
  for (const capture of env.captures) {
    if (values.out) writeFileSync(values.out + '/' + capture.name + '-' + capture.offset + '.png',
      Buffer.from(capture.png.split(',')[1], 'base64'));
    delete capture.png;
  }
  const frames = { js: [], simd: [] };
  const order = values.reverse ? ['simd', 'js', 'js', 'simd'] : ['js', 'simd', 'simd', 'js'];
  for (const name of order) {
    const block = await page.evaluate(args => window.block(args), { name, start: frames[name].length, size: samples / 2, samples });
    frames[name].push(...block);
  }
  for (const [i, a] of frames.js.entries()) {
    const b = frames.simd[i];
    if (a.offset !== b.offset || a.visible !== b.visible || a.shadows !== b.shadows) throw Error('Frame mismatch');
  }
  const ms = { js: timings(frames.js), simd: timings(frames.simd) };
  const result = { count, samples, mixed, order, chromium: browser.version(), env, ms };
  if (values.out) writeFileSync(values.out + '/result.json', JSON.stringify({ ...result, frames }, null, 2));
  console.log(JSON.stringify(result));
} finally {
  await browser.close();
}
