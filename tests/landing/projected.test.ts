import { expect, test } from 'bun:test';
import { projectedFragment } from '../../landing/src/stage/engine/projected.ts';
import { solidFragment } from '../../landing/src/stage/engine/shaders.ts';

test('projection sharing keeps each material table, PCF disk, tone curve and output stage intact', () => {
  for (const taps of [4, 8, 14]) for (const plain of [false, true]) {
    const original = solidFragment(taps, plain);
    const projected = projectedFragment(taps, plain);
    const start = (s: string) => s.slice(0, s.indexOf('  vec3 below;'));
    const develop = (s: string) => s.slice(s.indexOf('  vec3 bounce('), s.indexOf('  void main('));
    const output = (s: string) => s.slice(s.indexOf('    float coat ='));
    expect(start(projected)).toBe(start(original));
    expect(develop(projected)).toBe(develop(original));
    expect(output(projected)).toBe(output(original));
    expect(projected.match(/projectBoxes\(mirrored\)/g)).toHaveLength(1);
    expect(projected.includes('sheenExponent')).toBe(plain);
    expect(projected).not.toContain('studio(mirrored,');
  }
});

test('untextured labels share the direct rubber sheen exponent only while their roughness matches', () => {
  const surfaces = solidFragment(4).match(/SURFACES\b[^;]+/)![0];
  const roughness = Array.from(surfaces.matchAll(/vec4\(([^,]+),/g), m => Number(m[1]));
  expect(roughness).toHaveLength(8);
  expect(roughness[7]).toBe(roughness[2]);
});
