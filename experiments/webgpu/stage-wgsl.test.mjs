import { expect, test } from 'bun:test';
import { execFileSync } from 'node:child_process';
import { material, solidFragment } from '../../landing/src/stage/engine/shaders.ts';
import { stageWGSL } from './stage-wgsl.mjs';

function vectors(text, pattern) {
  return Array.from(text.matchAll(pattern), match => match[1].split(',').map(Number));
}

test('material parameters follow the WebGL model pack order', () => {
  const table = source => vectors(source.match(/SURFACES\b[^;]+/)[0], /vec4f?\(([^)]+)\)/g);
  const expected = table(solidFragment(4));
  expect(expected).toHaveLength(Object.keys(material).length);
  expect(table(stageWGSL())).toEqual(expected);
});

for (const taps of [4, 8, 14]) {
  test(`WebGPU reproduces the ${taps}-point WebGL shadow disk`, () => {
    const expected = vectors(solidFragment(taps).match(/DISK\b[^;]+/)[0], /vec2\(([^)]+)\)/g);
    const actual = vectors(stageWGSL(taps), /compareDepth\(at, basis \* vec2f\(([^)]+)\)/g);
    expect(expected).toHaveLength(taps);
    expect(actual).toEqual(expected);
  });

  // Optional independent compiler, installed outside the project per README.
  test.skipIf(!process.env.NAGA)(`Naga validates all entry points with ${taps} taps`, () => {
    execFileSync(process.env.NAGA, ['--stdin-file-path', 'stage.wgsl'], { input: stageWGSL(taps) });
  });
}

test('rejects invalid quality settings before building a pipeline', () => {
  for (const taps of [0, 4.5, Infinity, '4']) expect(() => stageWGSL(taps)).toThrow(RangeError);
});
