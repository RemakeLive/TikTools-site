import { expect, test } from 'bun:test';
import { ResidentRange } from '../../landing/src/stage/engine/resident.ts';

test('retained buffer matches bitwise across shrinking batches, replacement views and capacity growth', () => {
  const range = new ResidentRange();
  const storage = new Uint16Array(1024);
  let writes = 0, bytes = 0;
  const gl = {
    bufferSubData(_target: number, offset: number, src: Uint16Array, from: number, size: number) {
      writes++;
      bytes += size * 2;
      storage.set(src.subarray(from, from + size), offset / 2);
    },
  } as WebGL2RenderingContext;
  function put(data: Uint16Array | Float32Array, count: number, allocate = false) {
    if (allocate) storage.fill(0);
    range.update(gl, 0, data, count, allocate);
    const expected = new Uint16Array(data.buffer, data.byteOffset, count * data.BYTES_PER_ELEMENT / 2);
    expect(storage.subarray(0, expected.length)).toEqual(expected);
  }
  const data = Uint16Array.from({ length: 100 }, (_, i) => 3 + i);
  put(data, 100, true);
  put(data, 100);
  expect([writes, bytes]).toEqual([1, 200]);
  data[80] = 44;
  put(data, 100);
  expect([writes, bytes]).toEqual([2, 202]);
  put(data, 50);
  expect(writes).toBe(2);
  put(data.subarray(11), 89);
  put(data, 0);
  put(data, 50, true);
  const floats = Float32Array.from({ length: 200 }, (_, i) => i * .5);
  put(floats, 200);
  const count = writes;
  floats[0] = -0;
  put(floats, 200);
  expect(writes).toBe(count + 1);
  put(floats, 200, true);
});
