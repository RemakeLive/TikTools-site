import { expect, test } from 'bun:test';
import { openBackend, openTarget, type Backend } from '../../landing/src/stage/engine/backend.ts';
import type { Command, Frame } from '../../landing/src/stage/engine/frame.ts';
import type { Shot } from '../../landing/src/stage/engine/renderer.ts';

// Keep the actual frame encoder, ticket queue, fallback selection and cleanup.
// Replace just the browser transport and the destination surfaces.
async function run(mode: 'bitmap' | true, unsupported = false) {
  const events: string[] = [];
  const frames: Frame[] = [];
  let worker!: Transport;
  class Transport {
    onmessage!: (event: { data: unknown }) => void;
    postMessage(command: Command) {
      if (command.type === 'frame') frames.push(command);
      if (command.type !== 'open') return;
      worker = this;
      const probe = command.bitmap ? { close: () => events.push('probe released') } : undefined;
      this.onmessage({ data: { type: 'ready', lightweight: false, probe } });
    }
    terminate() {}
  }
  const mocks = {
    Worker: Transport, window: { setTimeout },
    OffscreenCanvas: class { transferToImageBitmap() {} },
    document: { createElement: () => ({ getContext: () => ({
      transferFromImageBitmap() {
        events.push('probe');
        if (unsupported) throw Error('Unsupported transfer');
      },
    }) }) },
  };
  const saved = Object.keys(mocks).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)] as const);
  let backend: Backend | undefined;
  try {
    Object.assign(globalThis, mocks);
    backend = await openBackend(true, () => { throw Error('Unexpected worker failure'); }, mode);
    const canvas = {
      getContext(name: string) {
        events.push(name);
        if (name === 'bitmaprenderer') return { transferFromImageBitmap: () => events.push('transfer') };
        return { clearRect() {}, drawImage: () => events.push('copy') };
      },
    } as unknown as HTMLCanvasElement;
    const target = openTarget(canvas, backend.bitmap);
    const submit = () => backend!.submit({} as Shot, [], 327, 181, false, paint => {
      paint(target);
      events.push('contact');
    });
    const deliver = (width = 327) => {
      const { ticket, data } = frames.shift()!;
      const bitmap = { width, height: 181, close: () => events.push('released') };
      worker.onmessage({ data: { type: 'image', ticket, data, bitmap } });
    };
    const cancel = submit();
    cancel?.();
    deliver();
    submit();
    deliver();
    if (backend.bitmap) {
      submit();
      expect(() => deliver(328)).toThrow('Unexpected worker image size');
    }
    return events;
  } finally {
    backend?.dispose();
    for (const [key, descriptor] of saved) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
}

test('only a current, exact-size worker image transfers before its contacts', async () => {
  expect(await run('bitmap')).toEqual([
    'probe', 'probe released', 'bitmaprenderer', 'released', 'transfer', 'contact', 'released', 'released',
  ]);
});

test('a failed detached transfer binds only 2D on the visible canvas', async () => {
  expect(await run('bitmap', true)).toEqual(['probe', 'probe released', '2d', 'released', 'copy', 'contact', 'released']);
});

test('the existing worker keeps its 2D destination without probing bitmap presentation', async () => {
  expect(await run(true)).toEqual(['2d', 'released', 'copy', 'contact', 'released']);
});
