import { cpuDelta, timings, verify } from './metrics.mjs';
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { gunzipSync } from 'node:zlib';

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' }, cases: { type: 'string', default: 'machine,1000' },
    profiles: { type: 'string', default: 'desktop' }, samples: { type: 'string' },
    rounds: { type: 'string', default: '1' }, timeout: { type: 'string', default: '90' },
    textured: { type: 'boolean' }, software: { type: 'boolean' }, requireGPU: { type: 'boolean' }, objects: { type: 'boolean' },
    chrome: { type: 'string' }, highResolution: { type: 'boolean' }, visibleOnly: { type: 'boolean' },
  },
});
const cases = opt.cases.split(','), profiles = opt.profiles.split(',');
if (!opt.out || !positionals.length || positionals.length > 2 || (opt.software && opt.requireGPU)
  || !cases.every(c => ['machine', '1000', '5000', '10000', '100000'].includes(c))
  || !profiles.every(p => ['desktop', 'phone'].includes(p))
  || ![opt.samples ?? 1, opt.rounds, opt.timeout].every(n => Number.isSafeInteger(+n) && +n > 0)) {
  throw Error('Usage: bun scripts/engine-bench/run.mjs BASE [CANDIDATE] --out NEW_DIR [--software|--requireGPU]');
}
const sha = input => createHash('sha256').update(input).digest('hex');
const save = (name, data) => writeFileSync(join(opt.out, name + '.json'), JSON.stringify(data, null, 2));
mkdirSync(opt.out);

async function build(root, index) {
  const stage = resolve(root, 'landing/src/stage');
  const bundle = await Bun.build({
    entrypoints: [join(import.meta.dir, 'probe.mjs')], target: 'browser', minify: false,
    plugins: [{ name: 'checkout', setup(builder) {
      builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
      builder.onResolve({ filter: /^vue$/ }, () => ({
        path: resolve(root, 'landing/node_modules/vue/dist/vue.runtime.esm-browser.prod.js'),
      }));
    } }],
  });
  if (!bundle.success || bundle.outputs.length !== 1) throw Error(String(bundle.logs));
  const script = await bundle.outputs[0].text();
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  const packs = {};
  for (const name of ['machine', 'gifts']) packs['/' + name + '.bin'] = gunzipSync(readFileSync(join(stage, 'models', name + '.bin')));
  const meta = { name: index ? 'candidate' : 'base', head: git('rev-parse', 'HEAD'),
    stageStatus: git('status', '--porcelain', '--', 'landing/src/stage'), bundle: sha(script),
    machine: sha(packs['/machine.bin']), gifts: sha(packs['/gifts.bin']) };
  return { meta, script, packs };
}

async function run(browser, { meta, script, packs }, config, name, references) {
  const phone = config.profile === 'phone';
  const page = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1366, height: 768 },
    hasTouch: phone, isMobile: phone, deviceScaleFactor: phone ? 3 : 1, reducedMotion: 'no-preference',
  });
  const system = await browser.newBrowserCDPSession();
  const cpu = async () => (await system.send('SystemInfo.getProcessInfo')).processInfo;
  const session = await page.context().newCDPSession(page);
  const heap = () => session.send('Runtime.getHeapUsage');
  const origin = 'http://localhost';
  await page.route('**/*', route => {
    const { origin: requestOrigin, pathname } = new URL(route.request().url());
    if (requestOrigin !== origin) return route.abort();
    if (Object.hasOwn(packs, pathname)) return route.fulfill({ body: packs[pathname] });
    if (pathname !== '/') return route.abort();
    return route.fulfill({
      contentType: 'text/html', headers: {
        'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp',
      },
      body: '<!DOCTYPE html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}</style><body>',
    });
  });
  await page.goto(origin);
  await page.addScriptTag({ content: script });
  const env = await page.evaluate(cfg => window.setup(cfg), config);
  const heapBefore = await heap();
  const before = await cpu();
  const measured = await page.evaluate(n => window.measure(n), config.samples);
  const cpuMs = cpuDelta(before, await cpu());
  const heapAfter = await heap();
  const signatures = await page.evaluate(() => window.signatures());
  const result = { meta, browser: browser.version(), config, env, ...measured, signatures,
    heapBefore, heapAfter, cpuMs, ms: timings(measured.frames), captures: [] };
  const pngs = [];
  for (let i = 0; i < env.captures; i++) {
    const { png, ...capture } = await page.evaluate(([i, ref]) => window.capture(i, ref), [i, references?.[i]]);
    const bytes = Buffer.from(png.split(',')[1], 'base64');
    writeFileSync(join(opt.out, name + '-' + i + '.png'), bytes);
    result.captures.push({ ...capture, sha256: sha(bytes) });
    pngs.push(png);
  }
  save(name, result);
  console.log(name, env.adapter, JSON.stringify(result.ms));
  return { result, pngs };
}

const builds = await Promise.all(positionals.map(build));
save('run', { options: opt, bun: Bun.version, sources: builds.map(build => build.meta) });
let pair = 0;
for (const profile of profiles) for (const size of cases) {
  const count = size === 'machine' ? 0 : Number(size);
  const [width, height] = profile === 'phone'
    ? (opt.highResolution ? [780, 844] : [298, 323])
    : (opt.highResolution ? [1366, 768] : [544, 306]);
  for (const mixed of count && !opt.visibleOnly ? [false, true] : [false]) for (let round = 0; round < +opt.rounds; round++) {
    const order = pair++ % 2 ? [...builds].reverse() : builds;
    let first;
    for (const checkout of order) {
      const name = [profile, size, mixed ? 'mixed' : 'visible', round, checkout.meta.name].join('-');
      const config = { profile, count, mixed, width, height, textured: !!opt.textured, requireGPU: !!opt.requireGPU,
        samples: +(opt.samples ?? (count === 100000 ? 5 : 10)),
        packed: !!count && checkout.meta.name === 'candidate' && !opt.objects };
      const browser = await chromium.launch({ executablePath: opt.chrome,
        args: opt.software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] });
      let alarm;
      try {
        const data = await Promise.race([
          run(browser, checkout, config, name, first?.pngs),
          new Promise((_, reject) => { alarm = setTimeout(() => reject(Error('Timeout')), +opt.timeout * 1000); }),
        ]);
        if (first) verify(first.result, data.result);
        else first = data;
      } catch (error) {
        console.error(name, error);
        save(name + '-failure', { error: String(error), config });
        process.exitCode = 1;
      } finally {
        clearTimeout(alarm);
        await browser.close();
      }
    }
  }
}
