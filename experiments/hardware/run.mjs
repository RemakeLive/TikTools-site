import { gate60, gate60ms } from './gate.mjs';
// Launch the exact portable bundle. No hardware flags unless explicitly selecting the software control.
import { probeAdapters, requireAdapter, softwareOptions } from './software.mjs';
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
const { values: opt } = parseArgs({ options: {
  pointer: { type: 'boolean' }, trajectory: { type: 'boolean' }, shadow: { type: 'string' }, pace: { type: 'boolean' }, bundle: { type: 'string', default: 'dist-lab' }, out: { type: 'string' },
  swiftshader: { type: 'string' }, chrome: { type: 'string' }, software: { type: 'boolean' }, count: { type: 'string', default: '0' },
  audit: { type: 'boolean' }, markers: { type: 'boolean' }, gate: { type: 'boolean' }, gate60ms: { type: 'boolean' }, requireGPU: { type: 'boolean' },
  samples: { type: 'string', default: '14' }, rounds: { type: 'string' },
  engines: { type: 'string' }, mixed: { type: 'boolean' },
  size: { type: 'string' }, still: { type: 'boolean' },
} });
if (opt.gate60ms && opt.gate) throw Error('Choose either --gate (60 Hz) or --gate60ms');
if (opt.gate60ms) opt.gate = true;
opt.rounds ??= opt.trajectory || opt.gate ? '8' : '2';
opt.engines ??= +opt.count ? 'published,stream' : 'published,swift';
if (opt.gate) {
  opt.requireGPU = true;
  opt.pace = true;
  if (opt.markers) throw Error('Use --markers on a separate trial');
}
opt.size ??= opt.gate ? '1366x768x1366x768' : '544x306x1366x768';
const [width, height, cw, ch] = opt.size.split('x').map(Number);
if (opt.requireGPU && (opt.software || opt.swiftshader)) throw Error('--requireGPU cannot select a software driver');
const config = { gate: !!opt.gate, markers: !!opt.markers, audit: !!opt.audit || !!opt.gate, pointer: !!opt.pointer, trajectory: !!opt.trajectory, pace: !!opt.pace, width, height, css: { width: cw, height: ch }, detailed: cw >= 760,
  count: +opt.count, mixed: !!opt.mixed, samples: +opt.samples, rounds: +opt.rounds, still: !!opt.still };
if (!Number.isSafeInteger(config.count) || config.count < 0 || config.count > 100000 ||
    !opt.out || ![width, height, cw, ch, config.samples, config.rounds].every(n => n > 0 && Number.isSafeInteger(n))) {
  throw Error('Pass --out NEW_DIR, --bundle PORTABLE_DIR and positive dimensions / samples');
}
if (opt.shadow) {
  if (!['512', '1024', '2048'].includes(opt.shadow) || opt.engines.split(',').some(n => !['direct', 'faces', 'projected'].includes(n))) {
    throw Error('Use --shadow 512|1024|2048 only with diagnostic GL engines');
  }
  config.shadowSize = +opt.shadow;
}
mkdirSync(opt.out);
const server = spawn('python3', [join(opt.bundle, 'prueba.py')], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  const url = String((await once(server.stdout, 'data'))[0]).match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ executablePath: opt.chrome,
    args: opt.software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [], ...softwareOptions(opt.swiftshader) });
  const page = await browser.newPage(config.detailed ? {
    viewport: { width: 1366, height: 900 },
  } : { viewport: { width: cw, height: ch * 2 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
  page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()); });
  page.on('pageerror', console.error);
  await page.goto(url);
  if (opt.requireGPU) {
    const adapters = await page.evaluate(probeAdapters, opt.engines.split(',').some(name => name.startsWith('gpu')));
    config.probe = adapters.gl;
    for (const [name, info] of Object.entries(adapters)) requireAdapter(name, info);
  }
  const observed = new Set();
  if (config.markers) {
    const { stageMarkers } = await import('../../scripts/engine-bench/markers.mjs');
    const session = await page.context().newCDPSession(page);
    await page.exposeFunction('observeStage', (name, source) =>
      stageMarkers(page, session, page.viewportSize(), 0, source, opt.out, name, config.count ? 16 : 56).then(() => { observed.add(name); }));
  }
  const report = await page.evaluate(([settings, engines]) => window.measure(settings, engines, true),
    [config, opt.engines.split(',')]);
  report.softwareControl = opt.swiftshader ? 'WebGL + WebGPU SwiftShader' : opt.software ? 'WebGL SwiftShader' : 'system';
  for (const [name, result] of Object.entries(report.results)) {
    if (opt.requireGPU) requireAdapter(name, result.info);
    if (config.shadowSize && result.info.shadowSize !== config.shadowSize) throw Error('Requested shadow size was not applied');
    if ((opt.swiftshader || opt.software && !name.startsWith('gpu')) && !/swiftshader/i.test(result.info.adapter)) {
      throw Error('Unexpected adapter ' + name + ' ' + result.info.adapter);
    }
  }
  if (opt.gate) report.gate = gate60(report, config.count ? 'stream' : 'swift');
  if (opt.gate60ms) report.gate60ms = gate60ms(report, config.count ? 'stream' : 'swift');
  function write(name, data) { writeFileSync(join(opt.out, name), data); }
  function png(name, data) { write(name, Buffer.from(data.split(',')[1], 'base64')); }
  if (report.fixture) {
    report.fixture.pictures.forEach((src, i) => png('picture-' + i + '.png', src));
    write('frames.json', JSON.stringify(report.fixture.frames));
    delete report.fixture;
  }
  for (const [name, result] of Object.entries(report.results)) {
    const { elapsed, gpu, color, shadow, colorCount, colorTriangles } = result.summary;
    console.log(name, JSON.stringify({ elapsed, gpu, color, shadow, colorCount, colorTriangles }));
    for (const im of result.images) {
      if (!im.png) continue;
      png(name + '-' + im.index + '.png', im.png);
      write(name + '-' + im.index + '.rgba', Buffer.from(im.rgba, 'base64'));
      delete im.png;
      delete im.rgba;
    }
  }
  console.log('Warnings', report.warnings);
  write('report.json', JSON.stringify(report, null, 2));
  await page.screenshot({ path: join(opt.out, 'report.png'), fullPage: true });
  if (config.markers && opt.engines.split(',').some(name => !observed.has(name))) throw Error('Missing compositor observations');
  if (opt.gate) {
    const [name, verdict] = opt.gate60ms ? ['60 ms', report.gate60ms] : ['60 Hz', report.gate];
    console.log(name, verdict);
    if (verdict?.status !== 'pipeline-pass') throw Error('Hardware ' + name + ' gate did not pass');
  }
  if (report.failures.length || ((opt.swiftshader || opt.requireGPU) && report.warnings.length)) {
    throw Error('Incomplete GPU trial ' + report.warnings.join(', '));
  }
} finally {
  await browser?.close();
  server.kill();
}
