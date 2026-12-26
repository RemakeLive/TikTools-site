import { expect, mock, spyOn, test } from 'bun:test';
import { Renderer, type Shot } from '../../landing/src/stage/engine/renderer.ts';
import { Visible } from '../../landing/src/stage/engine/visible.ts';
import { useStage } from '../../landing/src/stage/use-stage.ts';

// Resolve the landing workspace's Vue even with Bun's isolated linker.
const { effectScope, ref, shallowRef } = await import(Bun.resolveSync('vue', new URL('../../landing/', import.meta.url).pathname));
mock.module('../../landing/src/stage/motion.ts', () => ({ calm: ref(false), dark: ref(false) }));
const entry = await import('../../landing/src/stage/studio.ts');

function page() {
  const frames: FrameRequestCallback[] = [];
  const observed: Element[] = [];
  const mocks = {
    location: { search: '?engine=lean' },
    document: { fonts: { ready: Promise.resolve() }, addEventListener() {} },
    devicePixelRatio: 1,
    matchMedia: () => ({ addEventListener() {} }),
    requestAnimationFrame: (next: FrameRequestCallback) => frames.push(next),
    ResizeObserver: class { observe() {} unobserve() {} },
    IntersectionObserver: class {
      constructor(private readonly notify: (entries: Partial<IntersectionObserverEntry>[]) => void) {}
      observe(target: Element) {
        observed.push(target);
        this.notify([{ target, isIntersecting: true }]);
      }
      unobserve() {}
      disconnect() {}
    },
  };
  const saved = Object.keys(mocks).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const);
  Object.assign(globalThis, mocks);
  const scope = effectScope();
  return {
    observed, frames, scope,
    close() {
      scope.stop();
      for (const [key, descriptor] of saved) {
        if (descriptor) Object.defineProperty(globalThis, key, descriptor);
        else Reflect.deleteProperty(globalThis, key);
      }
    },
  };
}

function canvas() {
  const gl = new Proxy({ getExtension: () => null, getParameter: () => 'GPU' }, {
    get: (target, key) => Reflect.get(target, key) ?? (() => ({})),
  });
  return Object.assign(new EventTarget(), {
    clientWidth: 320, clientHeight: 180, getContext: () => gl,
  }) as unknown as HTMLCanvasElement;
}

for (const cancel of [false, true]) {
  test(cancel ? 'unmount during linking never observes a disposed canvas' : 'lean enters at the latest scroll target after linking', async () => {
    const { observed, frames, scope, close } = page();
    const link = Promise.withResolvers<void>();
    const compile = spyOn(Renderer.prototype, 'compile').mockReturnValue(link.promise);
    const render = spyOn(Renderer.prototype, 'render').mockImplementation(() => {});
    const visible = new Visible(true, () => { throw Error('Unexpected loss'); }, {}, true);
    try {
      const studio = scope.run(() => new entry.Studio(visible));
      const target = canvas();
      visible.warm!(target, new AbortController().signal);
      let scroll = 1, pose = -1;
      const shots: number[] = [];
      const stage = studio.mount(target, {
        enter() { pose = scroll; },
        update: () => 'rest',
        shoot() { shots.push(pose); return { shot: {} as Shot, draws: [] }; },
      }, () => { throw Error('Unexpected stage failure'); });
      expect(compile).toHaveBeenCalledTimes(1);
      scroll = 5;
      stage.wake();
      expect(observed).toEqual([]);
      expect(frames).toHaveLength(0);
      if (cancel) stage.dispose();
      link.resolve();
      await Bun.sleep(0);
      expect(observed).toEqual(cancel ? [] : [target]);
      expect(frames).toHaveLength(cancel ? 0 : 1);
      frames.shift()?.(16);
      expect(shots).toEqual(cancel ? [] : [5]);
      expect(render).toHaveBeenCalledTimes(cancel ? 0 : 1);
      stage.dispose();
    } finally {
      visible.dispose();
      render.mockRestore();
      compile.mockRestore();
      close();
    }
  });
}

test('a denied lean story context leaves the existing hero live', async () => {
  const { scope, close } = page();
  const dispose = mock(() => {});
  const warm = mock(() => { throw Error('Story WebGL unavailable'); });
  const studio = {
    renderer: { lightweight: false, warm, dispose },
    pack: async () => ({}),
  } as unknown as InstanceType<typeof entry.Studio>;
  const opening = spyOn(entry, 'openStudio').mockResolvedValue(studio);
  const prefetch = spyOn(entry, 'prefetchStory').mockReturnValue(false);
  try {
    const heroOpened = mock(() => {});
    const storyOpened = mock(() => {});
    const hero = scope.run(() => useStage(shallowRef(canvas()), ['gifts'], heroOpened));
    await Bun.sleep(0);
    expect(heroOpened).toHaveBeenCalledTimes(1);
    const story = scope.run(() => useStage(shallowRef(canvas()), ['machine', 'gifts'], storyOpened));
    await Bun.sleep(0);
    expect(warm).toHaveBeenCalledTimes(1);
    expect(story.flat.value).toBe(true);
    expect(storyOpened).not.toHaveBeenCalled();
    expect(hero.flat.value).toBe(false);
    expect(dispose).not.toHaveBeenCalled();
  } finally {
    prefetch.mockRestore();
    opening.mockRestore();
    close();
  }
});

for (const outcome of ['positive', 'inconclusive', 'stale', 'unmounted']) {
  test('first image check preserves contacts and fallback when ' + outcome, async () => {
    const { frames, scope, close } = page();
    const check = Promise.withResolvers<boolean>();
    const failed = mock(() => {});
    const events: string[] = [];
    const contact = mock(() => { events.push('cue'); });
    const getImageData = mock(() => ({ data: new Uint8ClampedArray(4) }));
    Object.assign(document, { createElement: () => ({ getContext: () => ({ drawImage() {}, getImageData }) }) });
    const checkRow = mock(() => check.promise);
    const renderer = {
      lightweight: false, threaded: false, checkRow,
      mount() {}, unmount() {},
      submit(...args: Parameters<Visible['submit']>) { args[6](() => { events.push('paint'); }); },
    } as unknown as Visible;
    try {
      const studio = scope.run(() => new entry.Studio(renderer));
      let updates = 0;
      const scene = {
        solid: () => updates > 1,
        update(): 'rest' | 'move' {
          if (++updates === 1) return 'move';
          if (updates === 2) stage.contact(contact);
          return 'rest';
        },
        shoot() { return { shot: {} as Shot, draws: [] }; },
      };
      const target = canvas();
      const stage = studio.mount(target, scene, failed);
      frames.shift()?.(16);
      expect(checkRow).toHaveBeenCalledTimes(0);
      frames.shift()?.(96);
      expect(checkRow).toHaveBeenCalledTimes(1);
      expect(events).toEqual(['paint', 'paint', 'cue']);
      expect(getImageData).toHaveBeenCalledTimes(0);
      if (outcome === 'stale') studio.repaint();
      if (outcome === 'unmounted') stage.dispose();
      check.resolve(outcome !== 'inconclusive');
      await Bun.sleep(0);
      const retry = outcome === 'inconclusive' || outcome === 'stale';
      expect(frames.length).toBe(retry ? 1 : 0);
      for (let i = 0; i < 8; i++) frames.shift()?.(112 + i * 16);
      expect(contact).toHaveBeenCalledTimes(1);
      expect(checkRow).toHaveBeenCalledTimes(1);
      expect(getImageData).toHaveBeenCalledTimes(retry ? 6 : 0);
      expect(failed).toHaveBeenCalledTimes(retry ? 1 : 0);
      stage.dispose();
    } finally {
      close();
    }
  });
}
