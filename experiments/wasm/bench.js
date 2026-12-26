import { chromium, firefox } from '@playwright/test';
import { decodePack } from '../../landing/src/stage/engine/models.ts';

const path = import.meta.dir;
const meshFile = await Bun.file(path + '/../../landing/src/stage/models/gifts.bin').arrayBuffer();
const mesh = decodePack(Bun.gunzipSync(meshFile).buffer).meshes.get('coin');
const bytes = await Bun.file(path + '/stream.wasm').bytes();
const scalarBytes = await Bun.file(path + '/scalar.wasm').bytes();
const js = await Bun.build({ entrypoints: [path + '/browser.js'], target: 'browser', format: 'iife' });
if (!js.success) throw new AggregateError(js.logs);
const script = await js.outputs[0].text();
const smoke = process.argv.includes('--smoke');
const engine = process.argv.includes('--firefox') ? firefox : chromium;
const browser = await engine.launch({ executablePath: engine === chromium ? process.env.CHROMIUM_PATH : undefined });
try {
  const page = await browser.newPage();
  await page.addScriptTag({ content: script });
  const options = { mesh, bytes: [...bytes], scalarBytes: [...scalarBytes], rounds: smoke ? 1 : 120, sizes: smoke ? [1000] : [64, 1000, 10000, 100000] };
  const result = await page.evaluate(args => window.benchmark(args), options);
  console.log(JSON.stringify({ browser: engine.name(), version: browser.version(), moduleBytes: bytes.length, ...result }));
} finally {
  await browser.close();
}
