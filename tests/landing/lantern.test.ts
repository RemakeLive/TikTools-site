import { expect, test } from 'bun:test';
import { projectedFragment } from '../../landing/src/stage/engine/projected.ts';
import { solidFragment } from '../../landing/src/stage/engine/shaders.ts';

test('plain lantern mode reuses all lit terms and keeps the original direct result when the lamp turns off', () => {
  for (const taps of [4, 8, 14]) for (const fragment of [solidFragment, projectedFragment]) for (const seed of [true, false]) {
    const full = fragment(taps, false, seed);
    const plain = fragment(taps, true, seed);
    const lamp = fragment(taps, true, seed, { lantern: true });
    const contribution = full.slice(full.indexOf('    vec3 toLantern'), full.indexOf('    color += base * sqrt(base)'));
    const helper = lamp.slice(lamp.indexOf('    vec3 toLantern'), lamp.indexOf('    return color;'));
    expect(contribution).toContain('received += lantern');
    expect(contribution).toContain('color += lantern');
    expect(helper).toBe(contribution);
    expect(lamp).toContain('#define PLAIN');
    expect(lamp).toContain('u_lanternOn ? withLantern(normal, mirrored, surface, base, received) : base * (1. - surface.y) * received');
    expect(plain).not.toContain('u_lanternOn');
    expect(fragment(taps, true, seed, { lantern: false })).toBe(plain);
    expect(fragment(taps, false, seed, { lantern: true })).toBe(full);
  }
});

test('materials eligible for plain lighting have zero transmission', () => {
  const surfaces = solidFragment(4).match(/SURFACES\b[^;]+/)![0];
  const transmission = Array.from(surfaces.matchAll(/vec4\([^)]*, ([^)]*)\)/g), match => Number(match[1]));
  expect([0, 1, 2, 7].map(code => transmission[code])).toEqual([0, 0, 0, 0]);
});
