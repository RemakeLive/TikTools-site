import { expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const stage = resolve(import.meta.dir, '../../landing/src/stage');
const build = await Bun.build({
  entrypoints: [join(import.meta.dir, 'stage-check.mjs')], target: 'browser',
  plugins: [{ name: 'stage', setup(builder) {
    builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
  } }],
});

test('the standalone stage bundles for a browser', () => {
  expect(build.logs).toEqual([]);
  expect(build.success).toBe(true);
  expect(build.outputs).toHaveLength(1);
});

test.skipIf(!process.env.NAGA)('Naga validates the two-projection compute kernel', async () => {
  const input = await Bun.file(join(import.meta.dir, 'stage-motion.wgsl')).text();
  execFileSync(process.env.NAGA, ['--stdin-file-path', 'stage-motion.wgsl'], { input });
});

// Same external webgpu package as run.mjs. Do not require an adapter in CI.
test.skipIf(!process.env.DAWN)('Dawn renders direct and indirect passes, textures and AA', async () => {
  const module = Buffer.from(await build.outputs[0].arrayBuffer()).toString('base64');
  const input = `
    import { create, globals } from ${JSON.stringify(pathToFileURL(resolve(process.env.DAWN)).href)};
    import { readFileSync } from 'node:fs';
    import { gunzipSync } from 'node:zlib';
    import { checkStage } from 'data:text/javascript;base64,${module}';
    Object.assign(globalThis, globals);
    const gpu = create([]);
    const data = new Uint8Array(gunzipSync(readFileSync(process.argv[2])));
    console.log(JSON.stringify(await checkStage(gpu, data.buffer)));
  `;
  const output = execFileSync('node', ['--input-type=module', '-', join(stage, 'models/machine.bin')], { input });
  expect(JSON.parse(output)).toHaveLength(2);
}, 30_000);
