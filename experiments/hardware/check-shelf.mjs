// From the repo root, with Bun and Playwright installed:
// node experiments/hardware/check-shelf.mjs --out /tmp/shelf --chrome /usr/bin/chromium [--software]
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';

const { values: options } = parseArgs({ options: {
  out: { type: 'string' }, chrome: { type: 'string' }, software: { type: 'boolean' },
} });
if (!options.out) throw Error('Use --out NEW_DIRECTORY');
mkdirSync(options.out);
const bundle = join(options.out, 'fixture.js');
execFileSync('bun', ['build', 'experiments/hardware/shelf-fixture.mjs', '--target=browser', '--outfile', bundle]);
const browser = await chromium.launch({ executablePath: options.chrome,
  args: options.software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] });
try {
  const page = await browser.newPage();
  page.on('console', message => { if (message.type() === 'error') console.error(message.text()); });
  page.on('pageerror', console.error);
  await page.setContent('<!doctype html><meta charset="utf-8">');
  await page.addStyleTag({ content: readFileSync('design/font.css', 'utf8') });
  await page.addScriptTag({ path: bundle });
  const source = gunzipSync(readFileSync('landing/src/stage/models/shelf.bin')).toString('base64');
  const report = await page.evaluate(data => window.compareShelf(data), source);
  for (const { name, png } of report.previews) {
    writeFileSync(join(options.out, name + '.png'), Buffer.from(png.split(',')[1], 'base64'));
  }
  delete report.previews;
  writeFileSync(join(options.out, 'report.json'), JSON.stringify(report, null, 2));
  console.log(report.adapter, report.uploads);
  console.table(report.shots.map(({ name, results: { normal, array, fallback } }) => ({
    name, color: [normal.color.draws, array.color.draws].join('/'),
    shadow: [normal.shadow.draws, array.shadow.draws].join('/'), changed: array.changed, peak: array.peak, fallback: fallback.changed,
  })));
  if (options.software) assert.match(report.adapter, /swiftshader/i);
  assert.deepEqual(report.uploads.array.beforeChange, { array: 1, images: 7, arrayMips: 1, regularMips: 0 });
  assert.deepEqual(report.uploads.array.final, { array: 1, images: 8, arrayMips: 2, regularMips: 0 });
  assert.equal(report.uploads.fallback.final.array, 1);
  for (const { name, resting, results: { normal, array, fallback } } of report.shots) {
    for (const pass of ['color', 'shadow']) {
      assert.deepEqual(normal[pass], fallback[pass], name);
      // Software singleton culling skips subpixel label triangles during
      // motion. The array submits every original label triangle in one draw.
      const extra = array[pass].triangles - normal[pass].triangles;
      assert.ok(extra >= 0 && extra <= (resting ? 0 : 7 * report.labelTriangles), name);
      assert.equal(normal[pass].instances, array[pass].instances, name);
      if (normal[pass].draws) assert.ok(array[pass].draws < normal[pass].draws, name);
    }
    assert.equal(fallback.changed, 0, name);
    assert.equal(array.changed, 0, name);
  }
} finally { await browser.close(); }
