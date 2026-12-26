// Build once on the development machine. The portable directory has no npm or Git dependency.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const published = '2e27b7e4a52ad1ab30f481a46e66049987f0a2f0';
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
  const versions = { published, candidate: git('rev-parse', 'HEAD'), dirty: !!git('status', '--porcelain', '--untracked-files=normal') };
  const result = await Bun.build({
    entrypoints: ['app.mjs', 'stage.mjs'].map(name => join(import.meta.dir, name)), target: 'browser',
    define: { __versions: JSON.stringify(versions) },
    plugins: [{ name: 'stage', setup(builder) {
      builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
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
  for (const name of ['machine', 'gifts', 'shelf']) {
    writeFileSync(join(out, name + '.raw'), Bun.gunzipSync(await Bun.file(join(stage, 'models', name + '.bin')).arrayBuffer()));
  }
  console.log(out, versions);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
