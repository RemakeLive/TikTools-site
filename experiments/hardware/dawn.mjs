// Reuse browser-generated cameras, picture texels, material batches and the matched GL reference.
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dir, '../..');
const stage = join(root, 'landing/src/stage');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const revision = { sha: git('rev-parse', 'HEAD'), dirty: !!git('status', '--porcelain', '--untracked-files=normal') };
const [path, directory] = process.argv.slice(2);
if (!path || !directory) throw Error('bun experiments/hardware/dawn.mjs PATH_TO_WEBGPU_INDEX_JS BENCH_DIRECTORY');
const bundled = await Bun.build({
  entrypoints: [join(import.meta.dir, 'dawn-entry.mjs')], target: 'browser',
  plugins: [{ name: 'stage', setup(builder) {
    builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
  } }],
});
if (!bundled.success || bundled.outputs.length !== 1) throw Error(String(bundled.logs));
const src = Buffer.from(await bundled.outputs[0].arrayBuffer()).toString('base64');
const probe = `
  import { create, globals } from ${JSON.stringify(pathToFileURL(resolve(path)).href)};
  import { readFileSync, writeFileSync } from 'node:fs';
  import { gunzipSync } from 'node:zlib';
  import { execFileSync } from 'node:child_process';
  import { join } from 'node:path';
  import { replay } from 'data:text/javascript;base64,${src}';
  Object.assign(globalThis, globals);
  const api = create([]);
  const read = name => readFileSync(join(process.argv[3], name));
  const json = name => JSON.parse(read(name));
  const convert = (input, args) => execFileSync('convert', args, { input, maxBuffer: 96 * 1024 * 1024 });
  await replay(api, {
    read, json, model: name => new Uint8Array(gunzipSync(readFileSync(join(process.argv[2], name + '.bin')))).buffer,
    picture(i) {
      const input = read('picture-' + i + '.png');
      const [width, height] = String(convert(input, ['png:-', '-format', '%w %h', 'info:'])).split(' ').map(Number);
      return { width, height, data: new Uint8Array(convert(input, ['png:-', '-depth', '8', 'rgba:-'])) };
    },
    write(name, pixels, original, { width, height }) {
      // Store the renderer output as ordinary straight-alpha PNG for comparison.
      const rgba = new Uint8ClampedArray(pixels), diff = new Uint8ClampedArray(pixels.length);
      for (let i = 0; i < pixels.length; i += 4) {
        const alpha = pixels[i + 3];
        if (alpha && alpha < 255) for (let j = i; j < i + 3; j++) rgba[j] = pixels[j] * 255 / alpha;
        for (let j = i; j < i + 3; j++) diff[j] = 8 * Math.max(Math.abs(pixels[j] - original[j]), Math.abs(alpha - original[i + 3]));
        diff[i + 3] = 255;
      }
      for (const [data, suffix] of [[rgba, ''], [diff, '-diff']]) {
        convert(data, ['-size', width + 'x' + height, '-depth', '8', 'rgba:-', join(process.argv[3], name + suffix + '.png')]);
      }
    },
    report(result) {
      result.dawnRevision = ${JSON.stringify(revision)};
      writeFileSync(join(process.argv[3], 'dawn.json'), JSON.stringify(result, null, 2));
      console.log(result.info, result.summary, result.images.map(x => [x.target, x.mae, x.silhouetteIoU]));
    },
  });
`;
execFileSync('node', ['--input-type=module', '-', join(stage, 'models'), resolve(directory)],
  { input: probe, stdio: ['pipe', 'inherit', 'inherit'] });
