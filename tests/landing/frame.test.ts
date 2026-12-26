import { expect, test } from 'bun:test';
import { decodeFrame, FrameEncoder, type Command, type Frame } from '../../landing/src/stage/engine/frame.ts';
import { pose, vec } from '../../landing/src/stage/engine/math.ts';
import type { Draw, Shot, Picture } from '../../landing/src/stage/engine/renderer.ts';

const mesh = { name: 'coin', first: 0, count: 3, min: vec(), size: vec(1, 1, 1) };
const pack = { meshes: new Map([[mesh.name, mesh]]), vertices: new ArrayBuffer(0), indices: new Uint32Array() };

test('worker frames snapshot shared pictures, models, poses and packed ranges before transfer', () => {
  const messages: Command[] = [];
  const encoder = new FrameEncoder((command, transfer) => {
    messages.push(structuredClone(command, { transfer }));
    if (command.type === 'frame') expect(command.data.byteLength).toBe(0);
  });
  const picture: Picture = { texture: 3, across: [0, 1, 0, 1], upward: [1, 0, 1, 0] };
  const item = { at: pose(vec(3, 2, 1)), glow: .5 };
  const data = new Float32Array(48).fill(-1).fill(7, 16, 32);
  const draws: Draw[] = [
    { mesh, pack, picture, instances: [item] },
    { mesh, pack, picture, instances: [], packed: { data, count: 1, offset: 1 }, glass: true },
  ];
  encoder.submit(1, {} as Shot, draws, 100, 50, false);
  const frame = messages[1] as Frame;
  expect(messages.map(m => m.type)).toEqual(['model', 'frame']);
  item.at.x = 99;
  data.fill(8);
  const texture = {} as WebGLTexture;
  const models = new Map([[0, pack]]);
  const result = decodeFrame(frame, models, new Map([[3, texture]]));
  expect(result[0]!.picture!.texture).toBe(texture);
  expect(result[1]!.picture!.texture).toBe(texture);
  expect(result[1]!.packed!.offset).toBe(1);
  expect(result[1]!.glass).toBe(true);
  expect(frame.data[3]).toBe(3);
  expect(frame.data[15]).toBe(.5);
  expect([...frame.data.slice(16, 32)]).toEqual(Array(16).fill(7));
  expect(() => decodeFrame(frame, models, new Map())).toThrow('Unknown picture');
  encoder.recycle(frame.data);
  encoder.submit(2, {} as Shot, draws, 100, 50, true);
  expect(frame.data.byteLength).toBe(0);
  expect(messages.map(m => m.type)).toEqual(['model', 'frame', 'frame']);
  expect((messages[2] as Frame).data[3]).toBe(99);
});

test('context-local texture arrays cannot become ordinary worker pictures', () => {
  const encoder = new FrameEncoder(() => { throw Error('Unexpected transfer'); });
  const picture: Picture = { texture: 3, across: [0, 1, 0, 1], upward: [1, 0, 1, 0], layers: new Int32Array(1) };
  const draw = { mesh, pack, picture, instances: [{ at: pose(vec()) }] };
  expect(() => encoder.submit(1, {} as Shot, [draw], 100, 50, false)).toThrow('Texture layers');
});
