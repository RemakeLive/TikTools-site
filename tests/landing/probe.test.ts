import { expect, spyOn, test } from 'bun:test';
import { visibleRow } from '../../landing/src/stage/engine/probe.ts';

function probe(alpha: number, mode: 'ready' | 'failure' | 'lost' | 'unsupported' = 'ready', mounted?: () => boolean) {
  const events: unknown[] = [];
  const target = 7;
  let waiting = true;
  const gl = {
    PIXEL_PACK_BUFFER: target, STREAM_READ: 1, RGBA: 2, UNSIGNED_BYTE: 3, SYNC_GPU_COMMANDS_COMPLETE: 4,
    TIMEOUT_EXPIRED: 5, CONDITION_SATISFIED: 6, ALREADY_SIGNALED: 8,
    isContextLost() { return mode === 'lost' && events.length > 0; },
    createBuffer: () => 'buffer',
    bindBuffer: (id: number, buffer: unknown) => events.push([id, buffer]),
    bufferData: (...args: unknown[]) => events.push(args),
    readPixels: (...args: unknown[]) => events.push(args),
    fenceSync: () => mode === 'unsupported' ? null : 'fence',
    flush: () => events.push('flush'),
    clientWaitSync(...args: unknown[]) {
      events.push(args);
      if (waiting) { waiting = false; return this.TIMEOUT_EXPIRED; }
      return mode === 'failure' ? 0 : this.CONDITION_SATISFIED;
    },
    getBufferSubData(id: number, offset: number, bytes: Uint8Array) {
      events.push(['read', id, offset, bytes.length]);
      bytes[0] = 255;
      bytes[bytes.length - 1] = alpha;
    },
    deleteBuffer: (resource: string) => events.push(['delete', resource]),
    deleteSync: (resource: string) => events.push(['delete', resource]),
  };
  const canvas = { width: 17, height: 29, getContext: () => gl } as unknown as HTMLCanvasElement;
  return { events, task: visibleRow(canvas, performance.now() + 3000, mounted ?? (() => true)) };
}
test('first-image check leaves the pack buffer unbound while a single scanline is in flight', async () => {
  const { events, task } = probe(9);
  expect(events).toEqual([[7, 'buffer'], [7, 68, 1], [0, 14, 17, 1, 2, 3, 0], [7, null], 'flush']);
  expect(await task).toBe(true);
  expect(events.slice(5)).toEqual([['fence', 0, 0], ['fence', 0, 0], [7, 'buffer'], ['read', 7, 0, 68], [7, null], ['delete', 'fence'], ['delete', 'buffer']]);
});
test('an inconclusive row always falls back and releases resources', async () => {
  for (const mode of ['ready', 'lost', 'failure', 'unsupported'] as const) {
    const { events, task } = probe(8, mode);
    expect(await task).toBe(false);
    expect(events.at(-1)).toEqual(['delete', 'buffer']);
    if (mode !== 'unsupported') expect(events.at(-2)).toEqual(['delete', 'fence']);
    if (mode !== 'ready') expect(events).not.toContainEqual(['read', 7, 0, 68]);
  }
});
test('teardown or an expired deadline while yielding releases both resources without polling again', async () => {
  const clock = spyOn(performance, 'now').mockReturnValue(0);
  try {
    for (const mode of ['unmount', 'deadline']) {
      let mounted = true;
      const { task, events } = probe(255, 'ready', () => mounted);
      expect(events.at(-1)).toBe('flush');
      if (mode === 'unmount') mounted = false;
      else clock.mockReturnValue(3000);
      expect(await task).toBe(false);
      expect(events.slice(5)).toEqual([[7, null], ['delete', 'fence'], ['delete', 'buffer']]);
    }
  } finally { clock.mockRestore(); }
});
