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
  let resize: (entries: { target: Element }[]) => void;
  let intersect: (entries: Partial<IntersectionObserverEntry>[]) => void;
  const mocks = {
    location: { search: '?engine=lean' },
    document: Object.assign(new EventTarget(), { fonts: { ready: Promise.resolve() }, hidden: false }),
    devicePixelRatio: 1,
    matchMedia: () => ({ addEventListener() {} }),
    requestAnimationFrame: (next: FrameRequestCallback) => frames.push(next),
    cancelAnimationFrame: () => { frames.length = 0; },
    ResizeObserver: class {
      constructor(notify: typeof resize) { resize = notify; }
      observe() {}
      unobserve() {}
    },
    IntersectionObserver: class {
      constructor(private readonly notify: typeof intersect) { intersect = notify; }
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
    resize(target: Element) {
      Object.assign(target, { clientWidth: 640 });
      resize([{ target }]);
    },
    intersect(target: Element, isIntersecting: boolean) { intersect([{ target, isIntersecting }]); },
    hide(hidden: boolean) {
      mocks.document.hidden = hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    },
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
  const gl = new Proxy({ isContextLost: () => false, getExtension: () => null, getParameter: () => 'GPU' }, {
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

// Control the fence separately from paint. The new generation can have
// already gone to rest by the time the first result arrives.
function pendingImage(blank = false) {
  const view = page();
  const target = canvas();
  const probes: Array<{ end: number; mounted: () => boolean; resolve(value: boolean): void; reject(reason: Error): void }> = [];
  const events: string[] = [];
  const failed = mock(() => {});
  const drawImage = mock(() => {});
  const getImageData = mock(() => ({ data: [0, 0, 0, blank ? 0 : 255] }));
  Object.assign(document, { createElement: () => ({ getContext: () => ({ drawImage, getImageData }) }) });
  const renderer = {
    lightweight: false, threaded: false, mount() {}, unmount() {},
    checkRow(_canvas: HTMLCanvasElement, end: number, mounted: () => boolean) {
      const check = Promise.withResolvers<boolean>();
      probes.push({ end, mounted, resolve: check.resolve, reject: check.reject });
      return check.promise;
    },
    submit(...args: Parameters<Visible['submit']>) { args[6](() => { events.push('paint'); }); },
  } as unknown as Visible;
  const studio = view.scope.run(() => new entry.Studio(renderer));
  const cue = mock(() => { events.push('cue'); });
  let ticks = 0;
  const scene = {
    solid: () => ticks >= 2,
    update(): 'move' | 'rest' {
      if (++ticks === 2) stage.contact(cue);
      return ticks === 1 ? 'move' : 'rest';
    },
    shoot() { return { shot: {} as Shot, draws: [] }; },
  };
  const mount = () => studio.mount(target, scene, failed);
  const stage = mount();
  const paint = (time = 112) => view.frames.shift()!(time);
  paint(16);
  expect(probes).toHaveLength(0);
  paint(96);
  expect(probes).toHaveLength(1);
  expect(events).toEqual(['paint', 'paint', 'cue']);
  expect(getImageData).not.toHaveBeenCalled();
  return { ...view, target, stage, mount, studio, probes, paint, drawImage, getImageData, failed, cue };
}

for (const outcome of ['positive', 'inconclusive', 'rejected', 'unmounted']) {
  test('first image check preserves contacts and fallback when ' + outcome, async () => {
    const p = pendingImage(true);
    try {
      if (outcome === 'unmounted') p.stage.dispose();
      if (outcome === 'rejected') p.probes[0]!.reject(new Error('read failed'));
      else p.probes[0]!.resolve(outcome !== 'inconclusive');
      await Promise.resolve();
      const fallback = outcome === 'inconclusive' || outcome === 'rejected';
      expect(p.frames).toHaveLength(fallback ? 1 : 0);
      for (let i = 0; i < 8; i++) p.frames.shift()?.(112 + i * 16);
      expect(p.cue).toHaveBeenCalledTimes(1);
      expect(p.probes).toHaveLength(1);
      expect(p.getImageData).toHaveBeenCalledTimes(fallback ? 6 : 0);
      expect(p.failed).toHaveBeenCalledTimes(fallback ? 1 : 0);
      expect(p.studio.probeFallbacks).toEqual({
        inconclusive: Number(outcome === 'inconclusive'), rejected: Number(outcome === 'rejected'), deadline: 0, staleLimit: 0,
      });
      p.stage.dispose();
    } finally { p.close(); }
  });
}

for (const change of ['resize', 'intersection', 'document']) {
  test('a late positive after ' + change + ' samples the new generation without a synchronous copy', async () => {
    const p = pendingImage();
    try {
      if (change === 'resize') p.resize(p.target);
      if (change === 'intersection') { p.intersect(p.target, false); p.intersect(p.target, true); }
      if (change === 'document') { p.hide(true); p.hide(false); }
      p.paint();
      expect(p.probes).toHaveLength(1);
      p.probes[0]!.resolve(true);
      await Promise.resolve();
      expect(p.frames).toHaveLength(1);
      p.paint();
      expect(p.probes).toHaveLength(2);
      expect(p.probes[1]!.end).toBe(p.probes[0]!.end);
      p.probes[1]!.resolve(true);
      await Promise.resolve();
      p.stage.wake();
      p.paint();
      expect(p.probes).toHaveLength(2);
      expect(p.drawImage).not.toHaveBeenCalled();
      expect(p.getImageData).not.toHaveBeenCalled();
      expect(p.cue).toHaveBeenCalledTimes(1);
      expect(p.frames).toHaveLength(0);
      expect(p.failed).not.toHaveBeenCalled();
    } finally { p.close(); }
  });
}

for (const reason of ['deadline', 'staleLimit', 'inconclusive'] as const) {
  test('a stale row has only one retry and one time budget before fallback for ' + reason, async () => {
    const p = pendingImage();
    const clock = spyOn(performance, 'now').mockReturnValue(p.probes[0]!.end - 1);
    try {
      p.hide(true);
      p.probes[0]!.resolve(true);
      await Promise.resolve();
      expect(p.frames).toHaveLength(0);
      if (reason === 'deadline') clock.mockReturnValue(p.probes[0]!.end);
      p.hide(false);
      if (reason !== 'deadline') {
        p.paint();
        if (reason === 'staleLimit') p.studio.repaint();
        p.probes[1]!.resolve(reason === 'staleLimit');
        await Promise.resolve();
      }
      p.paint();
      expect(p.probes).toHaveLength(reason === 'deadline' ? 1 : 2);
      expect(p.drawImage).toHaveBeenCalledTimes(1);
      expect(p.getImageData).toHaveBeenCalledTimes(1);
      expect(p.studio.probeFallbacks[reason]).toBe(1);
      expect(p.cue).toHaveBeenCalledTimes(1);
      expect(p.frames).toHaveLength(0);
      expect(p.failed).not.toHaveBeenCalled();
    } finally { clock.mockRestore(); p.close(); }
  });
}

test('a disposed retry cannot change a replacement slot on the same canvas', async () => {
  const p = pendingImage();
  try {
    p.studio.repaint();
    p.probes[0]!.resolve(true);
    await Promise.resolve();
    p.paint();
    p.stage.dispose();
    const replacement = p.mount();
    p.paint();
    expect(p.probes[1]!.mounted()).toBe(false);
    expect(p.probes[2]!.mounted()).toBe(true);
    p.probes[1]!.resolve(false);
    await Promise.resolve();
    expect(p.frames).toHaveLength(0);
    p.probes[2]!.resolve(true);
    await Promise.resolve();
    expect(p.frames).toHaveLength(0);
    expect(p.drawImage).not.toHaveBeenCalled();
    expect(p.cue).toHaveBeenCalledTimes(1);
    replacement.dispose();
  } finally { p.close(); }
});
