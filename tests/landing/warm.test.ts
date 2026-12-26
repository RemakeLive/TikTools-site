import { expect, test } from 'bun:test';
import { openTrial } from '../../landing/src/stage/engine/trial.ts';

// Exercise the real Renderer lifecycle without a DOM or driver. A request for
// a second probe canvas would fail in this environment.
function surface(software = true, failed = false) {
  const counts = { contexts: 0, links: 0, checks: 0, releases: 0 };
  const gl = new Proxy({
    RENDERER: 0x1f01,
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
    getContext: () => { counts.contexts++; return gl; },
  }) as unknown as HTMLCanvasElement;
  return { canvas, counts };
}

for (const software of [true, false]) {
  test(`lean links once on the story canvas and delays blocking checks (software=${software})`, async () => {
    const { canvas, counts } = surface(software);
    const scene = await openTrial('lean', true, () => { throw Error('Unexpected context loss'); });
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
