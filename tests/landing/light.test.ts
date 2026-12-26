import { expect, test } from 'bun:test';
import { lightOptions } from '../../landing/src/stage/engine/light.ts';
import { projectedFragment } from '../../landing/src/stage/engine/projected.ts';

test('all material programs expand the same ordered PCF disk and change nothing else', () => {
  const loop = /for \(int i = 0; i < TAPS; i\+\+\) \{\s*(sum \+= textureLod\([^;]+;)\s*\}/;
  for (const taps of [4, 8, 14]) for (const plain of [false, true]) {
    for (const seed of [false, true]) for (const lantern of [false, true]) {
      const reference = projectedFragment(taps, plain, seed, { lantern });
      const candidate = lightOptions.fragment(taps, plain, seed, { lantern });
      const indices = Array.from(candidate.matchAll(/DISK\[(\d+)\]/g), match => Number(match[1]));
      const expected = Array.from({ length: taps }, (_, i) => i);
      expect(reference).toMatch(loop);
      expect(indices).toEqual(expected);
      expect(candidate).toBe(reference.replace(loop, (_, sample: string) =>
        expected.map(i => sample.replace('DISK[i]', `DISK[${i}]`)).join('\n    ')));
    }
  }
});
