import { expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const stage = resolve(import.meta.dir, '../../landing/src/stage');
async function bundle(path) {
  const build = await Bun.build({
    entrypoints: [resolve(import.meta.dir, path)], target: 'browser',
    plugins: [{ name: 'stage', setup(builder) {
      builder.onResolve({ filter: /^@stage\// }, ({ path }) => ({ path: join(stage, path.slice(7)) }));
    } }],
  });
  if (!build.success) throw Error(String(build.logs));
  return 'data:text/javascript;base64,' + Buffer.from(await build.outputs[0].arrayBuffer()).toString('base64');
}
const { openWebGPU } = await import(await bundle('../../experiments/webgpu/landing-backend.mjs'));

function fixture() {
  const log = { lost: 0, destroys: 0, closes: 0, mounts: [], renders: [], pictures: [], deletes: [] };
  const loss = Promise.withResolvers();
  const device = Object.assign(new EventTarget(), {
    lost: loss.promise, destroy() { log.destroys++; loss.resolve(); },
    pushErrorScope() {}, async popErrorScope() { return null; },
  });
  const adapter = {
    info: {}, features: new Set(['timestamp-query']),
    async requestDevice({ requiredFeatures }) { log.features = requiredFeatures; return device; },
  };
  const gpu = { async requestAdapter() { return adapter; }, getPreferredCanvasFormat: () => 'bgra8unorm' };
  const probe = {};
  const stage = {
    surface(canvas) {
      log.mounts.push(canvas);
      return {
        render(...args) { log.renders.push({ canvas, args }); },
        dispose() { log.closes++; },
      };
    },
    picture(source, previous) { log.pictures.push({ source, previous }); return previous ?? {}; },
    deletePicture(handle) { log.deletes.push(handle); },
    timings: async () => [{ frame: 1 }],
    dispose() { log.disposed = true; },
  };
  function open(options = {}) {
    return openWebGPU(true, () => log.lost++, {
      gpu, createCanvas: () => probe,
      async createRenderer(received, props) {
        if (received !== device) throw Error('Expected a single shared device');
        stage.lightweight = props.lightweight;
        return stage;
      },
      ...options,
    });
  }
  return { log, loss, device, adapter, stage, probe, open };
}

test('unsupported devices, validation errors and rejected startup leave the landing free to use WebGL', async () => {
  const missing = fixture();
  expect(await missing.open({ gpu: null })).toBeNull();
  expect(await missing.open({ gpu: { requestAdapter: async () => null } })).toBeNull();
  expect(missing.log.mounts).toHaveLength(0);
  for (const cause of ['compile', 'probe', 'validation']) {
    const { open, log, device, stage } = fixture();
    if (cause === 'probe') stage.surface = () => { throw Error('Unavailable'); };
    if (cause === 'validation') device.popErrorScope = async () => ({ message: 'Invalid' });
    const options = cause === 'compile' ? { createRenderer: async () => { throw Error('Compile'); } } : {};
    expect(await open(options)).toBeNull();
    expect(log.destroys).toBe(1);
    expect(log.lost).toBe(0);
  }
});

test('a device arriving after fallback is discarded without opening a surface', async () => {
  const { open, adapter, device, log } = fixture();
  const delayed = Promise.withResolvers();
  adapter.requestDevice = () => delayed.promise;
  expect(await open({ timeout: 1 })).toBeNull();
  delayed.resolve(device);
  await delayed.promise;
  expect(log.destroys).toBe(1);
  expect(log.mounts).toHaveLength(0);
});

test('only accepted current mounts submit, resize or upload pictures across seven slots', async () => {
  const { open, log, probe } = fixture();
  const backend = await open();
  expect(backend.threaded).toBe(false);
  expect(backend.lightweight).toBe(false);
  expect(log.features).toEqual([]);
  const canvases = Array.from({ length: 7 }, () => ({}));
  for (const canvas of canvases) backend.mount(canvas);
  const [a, b] = canvases;
  expect(() => backend.mount(a)).toThrow();
  expect(() => backend.mount({})).toThrow();
  const id = backend.picture('first');
  const draw = { picture: { texture: id } };
  const paint = (canvas, present = run => run()) => backend.submit(canvas, {}, [draw], 150, 100, false, present);
  let late;
  paint(a, run => { late = run; });
  backend.unmount(a);
  backend.mount(a);
  late();
  paint(a, () => {});
  expect(log.mounts).toEqual([probe]);
  expect(log.pictures).toHaveLength(0);
  paint(a, run => { late = run; });
  paint(a);
  paint(b);
  late();
  expect(log.renders).toHaveLength(2);
  expect(log.renders[0].args.slice(2)).toEqual([150, 100, false, false]);
  expect(log.renders[1].canvas).toBe(b);
  expect(draw.picture.texture).toBe(id);
  const handle = log.renders[0].args[1][0].picture.texture;
  expect(log.renders[1].args[1][0].picture.texture).toBe(handle);
  expect(log.pictures).toHaveLength(1);
  expect(backend.picture('updated', id)).toBe(id);
  paint(b);
  expect(log.pictures[1].previous).toBe(handle);
  backend.deletePicture(id);
  backend.deletePicture(id);
  expect(log.deletes).toEqual([handle]);
  expect(() => paint(a)).toThrow();
  backend.dispose();
  backend.dispose();
  await Promise.resolve();
  expect(log.destroys).toBe(1);
  expect(log.lost).toBe(0);
});

test('optional timestamps, fallback adapter policy and loss are independent of user controls', async () => {
  const { open, adapter, log, device, loss } = fixture();
  adapter.info.isFallbackAdapter = true;
  const backend = await open({ measure: true });
  expect(backend.lightweight).toBe(true);
  expect(log.features).toEqual(['timestamp-query']);
  const canvas = {};
  backend.mount(canvas);
  backend.submit(canvas, {}, [], 100, 50, true, run => run());
  expect(log.renders[0].args.slice(2)).toEqual([100, 50, true, true]);
  expect(await backend.timings()).toEqual([{ frame: 1 }]);
  device.dispatchEvent(new Event('uncapturederror'));
  loss.resolve();
  await Promise.resolve();
  expect(log.lost).toBe(1);
  expect(log.destroys).toBe(1);
  expect(() => backend.mount({})).toThrow();
});

test.skipIf(!process.env.DAWN)('Dawn switches actual color attachments and preserves row orientation', async () => {
  const input = `
    import { create, globals } from ${JSON.stringify(pathToFileURL(resolve(process.env.DAWN)).href)};
    import { checkSurfaces } from '${await bundle('./webgpu-surfaces.mjs')}';
    Object.assign(globalThis, globals);
    const gpu = create([]);
    console.log(await checkSurfaces(gpu));
  `;
  const output = execFileSync('node', ['--input-type=module', '-'], { input });
  expect(output.toString().trim()).toBe('true');
}, 30_000);
