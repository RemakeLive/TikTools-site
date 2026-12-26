import { expect, test } from 'bun:test';
import { openTrial } from '../../landing/src/stage/engine/trial.ts';
import { Renderer } from '../../landing/src/stage/engine/renderer.ts';

// Exercise the real Renderer lifecycle without a DOM or driver. A request for
// a second probe canvas would fail in this environment.
function surface(software = true, failed = false) {
  const counts = { contexts: 0, links: 0, checks: 0, releases: 0 };
  const gl = new Proxy({
    RENDERER: 0x1f01,
    TIMEOUT_EXPIRED: 0x911b,
    SYNC_GPU_COMMANDS_COMPLETE: 0x9117,
    fenceSync: () => null,
    getParameter: (name: number) => name === 0x1f01 ? (software ? 'SwiftShader' : 'GPU') : 4,
    getExtension: (name: string) => name === 'WEBGL_lose_context' ? { loseContext: () => counts.releases++ } : null,
    getContextAttributes: () => ({ antialias: true }),
    createShader: () => failed ? null : {},
    linkProgram: () => counts.links++,
    getProgramParameter: () => { counts.checks++; return true; },
  }, {
    get: (target, key) => Reflect.get(target, key) ?? (() => ({})),
  });
  const canvas = Object.assign(new EventTarget(), {
    hasAttribute: () => false,
    getContext: () => { counts.contexts++; return gl; },
  }) as unknown as HTMLCanvasElement;
  return { canvas, counts, gl };
}

for (const mode of ['lean', 'swift'] as const) for (const software of [true, false]) {
  test(`${mode} links once on the story canvas and delays blocking checks (software=${software})`, async () => {
    const { canvas, counts } = surface(software);
    const scene = await openTrial(mode, true, () => { throw Error('Unexpected context loss'); });
    if (!scene?.warm) throw Error('Expected warmup support');
    const visit = new AbortController();
    scene.warm(canvas, visit.signal);
    expect(scene.lightweight).toBe(software);
    expect(counts.links).toBeGreaterThan(0);
    expect(counts.checks).toBe(0);
    const linked = counts.links;
    scene.mount(canvas);
    await Promise.resolve();
    expect(counts).toEqual({ contexts: 1, links: linked, checks: linked, releases: 0 });
    expect(() => scene.mount(canvas)).toThrow();
    // The mounted stage owns the surface now.
    visit.abort();
    expect(counts.releases).toBe(0);
    scene.unmount(canvas);
    scene.dispose();
    expect(counts.releases).toBe(1);
  });
}

test('pausing during loading releases every reservation without consuming the context budget', async () => {
  const scene = await openTrial('lean', true, () => { throw Error('Unexpected context loss'); });
  if (!scene?.warm) throw Error('Expected warmup support');
  for (let i = 0; i < 9; i++) {
    const { canvas, counts } = surface();
    const visit = new AbortController();
    scene.warm(canvas, visit.signal);
    visit.abort();
    canvas.dispatchEvent(new Event('webglcontextlost'));
    scene.warm(canvas, visit.signal);
    expect(counts.contexts).toBe(1);
    expect(counts.checks).toBe(0);
    expect(counts.releases).toBe(1);
  }
  scene.dispose();
});

test('context loss before mount terminates the trial once', async () => {
  const { canvas, counts } = surface();
  let lost = 0;
  const scene = await openTrial('lean', true, () => { lost++; });
  if (!scene?.warm) throw Error('Expected warmup support');
  const visit = new AbortController();
  scene.warm(canvas, visit.signal);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  visit.abort();
  expect(lost).toBe(1);
  expect(counts.releases).toBe(1);
  expect(() => scene.mount(canvas)).toThrow();
});

test('failed shader creation leaves no listener referring to an unmounted slot', async () => {
  const { canvas } = surface(true, true);
  let lost = 0;
  const scene = await openTrial('lean', true, () => { lost++; });
  if (!scene?.warm) throw Error('Expected warmup support');
  expect(() => scene.warm!(canvas, new AbortController().signal)).toThrow('WebGL context lost');
  canvas.dispatchEvent(new Event('webglcontextlost'));
  expect(lost).toBe(0);
  scene.dispose();
});

test('lean flushes after placing the link fence and cancels a pending poll on disposal', async () => {
  const { canvas, counts, gl } = surface();
  const order: string[] = [];
  Object.assign(gl, {
    fenceSync: () => { order.push('fence'); return {}; },
    flush: () => order.push('flush'),
    clientWaitSync: () => { order.push('poll'); return gl.TIMEOUT_EXPIRED; },
    deleteSync: () => order.push('delete'),
  });
  const scene = await openTrial('lean', true, () => { throw Error('Unexpected context loss'); });
  if (!scene?.warm) throw Error('Expected warmup support');
  scene.warm(canvas, new AbortController().signal);
  expect(order).toEqual(['fence', 'flush']);
  scene.mount(canvas);
  scene.dispose();
  await Bun.sleep(25);
  expect(order).toEqual(['fence', 'flush', 'poll', 'delete']);
  expect(counts.checks).toBe(0);
});

for (const status of [0x911c, 0x911d]) {
  test(`link status remains checked after a zero-timeout fence poll returns ${status}`, async () => {
    const { canvas, counts, gl } = surface();
    let polls = 0, releases = 0;
    const fence = {};
    Object.assign(gl, {
      fenceSync: () => fence,
      clientWaitSync: (...args: unknown[]) => {
        expect(args).toEqual([fence, 0, 0]);
        return polls++ ? status : gl.TIMEOUT_EXPIRED;
      },
      deleteSync: () => releases++,
    });
    const renderer = new Renderer({ canvas, detailed: true, onLost: () => {} });
    renderer.warmLinks();
    const compiled = renderer.compile();
    expect(counts.checks).toBe(0);
    await compiled;
    renderer.dispose();
    expect(polls).toBe(2);
    expect(releases).toBe(1);
    expect(counts.checks).toBe(counts.links);
  });
}

test('only the optional software prepass uses the depth-only branch', async () => {
  for (const software of [true, false]) for (const prepass of [true, false]) {
    const { canvas, gl } = surface(software);
    const shaders: string[] = [];
    Object.assign(gl, { shaderSource(_: unknown, source: string) { shaders.push(source); } });
    const scene = await openTrial('lean', false, () => { throw Error('Unexpected loss'); }, prepass);
    if (!scene?.warm) throw Error('Expected warmup support');
    scene.warm(canvas, new AbortController().signal);
    expect(shaders.some(code => code.includes('u_depthOnly'))).toBe(software && prepass);
    expect(shaders.some(code => code.includes('u_shadow'))).toBe(true);
    scene.dispose();
  }
});

test('the array shader links only on an explicitly tagged swift shelf', async () => {
  for (const mode of ['lean', 'swift'] as const) for (const shelf of [false, true]) {
    const { gl, canvas } = surface();
    const sources: string[] = [];
    Object.assign(gl, { shaderSource: (_shader: unknown, code: string) => sources.push(code) });
    Object.assign(canvas, { hasAttribute: (name: string) => shelf && name === 'data-cartridge-labels' });
    const scene = await openTrial(mode, true, () => { throw Error('Unexpected context loss'); });
    if (!scene?.warm) throw Error('Expected warmup support');
    scene.mount(canvas);
    await Promise.resolve();
    expect(sources.filter(s => s.includes('sampler2DArray u_labels'))).toHaveLength(mode === 'swift' && shelf ? 1 : 0);
    scene.dispose();
  }
});

test('a rejected label program retries the ordinary material on the same context exactly once', async () => {
  for (const fail of ['array', 'all', 'lost']) {
    const { canvas, gl, counts } = surface();
    let optional: object | undefined;
    const deleted: object[] = [];
    Object.assign(gl, {
      createProgram: () => ({}),
      shaderSource(shader: { array: boolean }, source: string) { shader.array = source.includes('sampler2DArray u_labels'); },
      attachShader(program: object, shader: { array: boolean }) { if (shader.array) optional = program; },
      getProgramParameter: (program: object) => fail !== 'all' && program !== optional,
      getAttachedShaders: () => [],
      getProgramInfoLog: () => 'Rejected test program',
      deleteProgram: (program: object) => deleted.push(program),
      isContextLost: () => fail === 'lost',
    });
    const renderer = new Renderer({ canvas, detailed: true, layers: 16, onLost() {} });
    expect(optional).toBeDefined();
    const before = counts.links;
    if (fail === 'array') {
      await renderer.compile();
      expect(renderer.supportsLayers).toBe(false);
      await renderer.compile();
    } else await expect(renderer.compile()).rejects.toThrow('Rejected test program');
    expect(counts.links).toBe(before + Number(fail !== 'lost'));
    expect(counts.contexts).toBe(1);
    expect(deleted).toEqual(fail === 'lost' ? [] : [optional]);
    renderer.dispose();
  }
});

test('a lost context never acknowledges a fresh frame before the browser dispatches its loss event', async () => {
  const { canvas, gl, counts } = surface();
  Object.assign(canvas, { width: 1, height: 1, hasAttribute: () => true });
  let lost = false, acknowledged = 0, failed = 0;
  Object.assign(gl, { isContextLost: () => lost });
  const scene = await openTrial('swift', true, () => { failed++; });
  if (!scene?.warm) throw Error('Expected warmup support');
  scene.mount(canvas);
  await Promise.resolve();
  lost = true;
  scene.submit(canvas, {} as never, [], 400, 300, false, paint => {
    acknowledged++;
    paint();
  });
  await Promise.resolve();
  expect(acknowledged).toBe(0);
  expect([canvas.width, canvas.height]).toEqual([1, 1]);
  expect(failed).toBe(1);
  canvas.dispatchEvent(new Event('webglcontextlost'));
  expect(failed).toBe(1);
  expect(counts.releases).toBe(1);
});
