import { expect, test } from 'bun:test';
import { renderCoin } from '../../landing/src/stage/coin-audio.ts';

for (const cue of ['single', 'stack', 'pour'] as const) {
  test(`${cue} synthesizes a bounded strike with a clean ending`, () => {
    const samples = renderCoin(cue, 491);
    let peak = 0;
    for (const value of samples) peak = Math.max(peak, Math.abs(value));
    expect(peak).toBeGreaterThan(.1);
    expect(peak).toBeLessThan(.73);
    expect(Math.abs(samples[0]!)).toBe(0);
    expect(Math.abs(samples.at(-1)!)).toBe(0);
    if (cue === 'single') {
      expect(samples.slice(4800, 9600).some(value => Math.abs(value) > .005)).toBe(true);
    }
  });
}
