// Untimed verification only. Run after the portable build:
// CHROMIUM=/usr/bin/chromium node tests/experiments/check-orbits.mjs dist-lab --software
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({ allowPositionals: true, options: { software: { type: 'boolean' } } });
const server = spawn('python3', [join(positionals[0] ?? 'dist-lab', 'prueba.py')], { stdio: ['ignore', 'pipe', 'inherit'] });
let browser;
try {
  const url = String((await once(server.stdout, 'data'))[0]).match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM,
    args: values.software ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [] });
  const page = await browser.newPage();
  await page.goto(url);
  const result = await page.evaluate(async () => {
    const { decodePack, grid, orbitGrid, STRIDE } = await import('/stage.mjs');
    const machine = decodePack(await (await fetch('/machine.raw')).arrayBuffer());
    const gl = document.createElement('canvas').getContext('webgl2');
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const adapter = gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
    let checked = 0, maxError = 0;
    for (const mixed of [false, true]) {
      const config = { count: 513, width: 544, height: 306, mixed, packed: true };
      const reference = grid({ machine }, config);
      const scene = orbitGrid({ machine }, config);
      const { motion } = scene;
      if (motion.count !== (mixed ? Math.ceil(config.count / 4) : config.count)) throw Error('Unexpected instance count');
      const rows = new Float32Array(motion.count * STRIDE);
      for (const index of [0, 1, 55, 111, 1023, 1e9, 55]) {
        const source = reference.frame(index).draws[0].packed.data;
        scene.frame(index);
        motion.update(gl);
        gl.bindBuffer(gl.COPY_READ_BUFFER, motion.buffer);
        gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, rows);
        gl.bindBuffer(gl.COPY_READ_BUFFER, null);
        if (gl.getError() !== gl.NO_ERROR) throw Error('Orbit feedback failed');
        for (let j = 0; j < motion.count; j++) {
          const offset = j * STRIDE * (mixed ? 4 : 1);
          for (let k = 0; k < STRIDE; k++) {
            const delta = Math.abs(rows[j * STRIDE + k] - source[offset + k]);
            if (!(delta <= (k >= 12 ? 0 : 1e-5))) throw Error('Orbit row mismatch ' + [mixed, index, j, k, delta]);
            maxError = Math.max(maxError, delta);
          }
          checked++;
        }
      }
      motion.dispose();
    }
    return { adapter, checked, maxError };
  });
  console.log(result);
} finally {
  await browser?.close();
  server.kill();
}
