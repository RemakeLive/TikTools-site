import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { gunzipSync } from 'node:zlib';

const { values: { chrome, dawn, count } } = parseArgs({ options: {
  chrome: { type: 'string' }, dawn: { type: 'string' }, count: { type: 'string', default: '1000' },
} });
if ((chrome && dawn) || !['1000', '5000', '10000', '100000'].includes(count)) {
  throw Error('Usage: bun experiments/webgpu/run.mjs [--chrome PATH | --dawn PATH] [--count 1000|5000|10000|100000]');
}
const stage = resolve(import.meta.dir, '../../landing/src/stage');
const built = await Bun.build({
  entrypoints: [join(import.meta.dir, 'check.mjs')], target: 'browser', minify: false,
  plugins: [{ name: 'stage', setup(builder) {
    builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
  } }],
});
if (!built.success || built.outputs.length !== 1) throw Error(String(built.logs));
const source = await built.outputs[0].text();
const model = join(stage, 'models/machine.bin');
if (dawn) {
  const entry = pathToFileURL(resolve(dawn)).href;
  const probe = `
    import { create, globals } from ${JSON.stringify(entry)};
    import { readFileSync } from 'node:fs';
    import { gunzipSync } from 'node:zlib';
    Object.assign(globalThis, globals);
    ${source}
    const data = new Uint8Array(gunzipSync(readFileSync(process.argv[2])));
    const result = await globalThis.runGrid(create([]), data.buffer, ${count});
    console.log(JSON.stringify({ backend: 'Dawn offscreen', ...result }, null, 2));
  `;
  execFileSync('node', ['--input-type=module', '-', model], { input: probe, stdio: ['pipe', 'inherit', 'inherit'] });
} else {
  const pack = gunzipSync(await Bun.file(model).arrayBuffer());
  const browser = await chromium.launch({ executablePath: chrome });
  try {
    const page = await browser.newPage();
    await page.route('**/*', route => {
      const url = route.request().url();
      if (url === 'http://localhost/machine.bin') return route.fulfill({ body: pack });
      if (url !== 'http://localhost/') return route.abort();
      return route.fulfill({ contentType: 'text/html', body: '<canvas width="544" height="306"></canvas>' });
    });
    await page.goto('http://localhost/');
    await page.addScriptTag({ content: source });
    const result = await page.evaluate(async n => {
      const bytes = await (await fetch('/machine.bin')).arrayBuffer();
      return globalThis.runGrid(navigator.gpu, bytes, n, document.querySelector('canvas'));
    }, +count);
    console.log(JSON.stringify({ backend: 'Chromium', version: browser.version(), ...result }, null, 2));
  } finally {
    await browser.close();
  }
}
