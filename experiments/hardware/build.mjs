// Build once on the development machine. The portable directory has no npm or Git dependency.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const published = '2ab2c3ebed240308aa95cea50b864a310b9c0a14';
const round2 = '235e8fe72b95744ae4f46a99e4f309ba4393d2a0';
const root = resolve(import.meta.dir, '../..');
const stage = join(root, 'landing/src/stage');
const out = resolve(process.argv[2] || 'dist-lab');
const scratch = mkdtempSync(join(tmpdir(), 'stage-reference-'));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
try {
  mkdirSync(out, { recursive: true });
  for (const name of ['renderer', 'models', 'math', 'resolution', 'shaders']) {
    writeFileSync(join(scratch, name + '.ts'), git('show', published + ':landing/src/stage/engine/' + name + '.ts'));
  }
  mkdirSync(join(scratch, 'round2'));
  for (const name of ['renderer', 'models', 'math', 'resolution', 'shaders', 'face', 'projected', 'packed']) {
    writeFileSync(join(scratch, 'round2', name + '.ts'), git('show', round2 + ':landing/src/stage/engine/' + name + '.ts'));
  }
  const versions = { published, round2, candidate: git('rev-parse', 'HEAD'), dirty: !!git('status', '--porcelain', '--untracked-files=normal') };
  const result = await Bun.build({
    entrypoints: ['app.mjs', 'stage.mjs'].map(name => join(import.meta.dir, name)), target: 'browser',
    define: { __versions: JSON.stringify(versions) },
    plugins: [{ name: 'stage', setup(builder) {
      builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
      builder.onResolve({ filter: /^@r2\// }, ({ path }) => ({ path: join(scratch, 'round2', path.slice(4)) }));
      builder.onResolve({ filter: /^@published$/ }, () => ({ path: join(scratch, 'renderer.ts') }));
      builder.onResolve({ filter: /^vue$/ }, () => ({
        path: resolve(root, 'landing/node_modules/vue/dist/vue.runtime.esm-browser.prod.js'),
      }));
    } }],
  });
  if (!result.success || result.outputs.length !== 2) throw Error(String(result.logs));
  for (const name of ['app.js', 'stage.js']) {
    const entry = result.outputs.find(file => file.path.endsWith('/' + name));
    if (!entry) throw Error('Missing output ' + name);
    await Bun.write(join(out, name === 'stage.js' ? 'stage.mjs' : name), entry);
  }
  for (const name of ['index.html', 'prueba.py', 'LIBRARY.md']) copyFileSync(join(import.meta.dir, name), join(out, name));
  for (const name of ['font.css', 'OFL.txt']) copyFileSync(join(root, 'design', name), join(out, name));
  for (const name of ['heart.webp', 'rose.webp']) copyFileSync(join(stage, '../pictures', name), join(out, name));
  for (const name of ['machine', 'gifts', 'shelf']) {
    writeFileSync(join(out, name + '.raw'), Bun.gunzipSync(await Bun.file(join(stage, 'models', name + '.bin')).arrayBuffer()));
  }
  console.log(out, versions);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
