import type { GiftKind } from './gifts.ts';
import type { Cue } from './synthesis.ts';

type Surface = GiftKind | 'floor';

// The softer side absorbs the attack, regardless of which body was moving.
const softness = { coin: 0, heart: 1, bubble: 2, rose: 3 };
const softer = (a: GiftKind, b: Surface) => b === 'floor' || softness[a] >= softness[b] ? a : b;
const softHits = {
  rose: ['petal', 'petalCoin'],
  heart: ['rubber', 'rubberCoin'],
  bubble: ['drop', 'dropCoin'],
} as const satisfies Partial<Record<GiftKind, readonly [Cue, Cue]>>;

/** Hard contacts keep the existing coin voices. Softer ones have a rounded
 * attack and a small upward pitch offset independent of their brightness. */
export function softImpact(a: GiftKind, b: Surface) {
  const material = softer(a, b);
  if (material === 'coin') return undefined;
  const metal = a === 'coin' || b === 'coin';
  return {
    cue: softHits[material][metal ? 1 : 0],
    volume: b === 'floor' ? .19 : metal ? .17 : a === b ? .12 : .14,
    speed: material === 'rose' ? 1.035 : material === 'heart' ? 1.042 : 1.048,
  } as const;
}

const textures = { rose: 'rustle', heart: 'rub', bubble: 'rub', coin: 'scrape' } as const satisfies Record<GiftKind, Cue>;

/** Contact speeds in CSS pixels/s. Ignore solver drift and let a rolling
 * rim make a pulsing sound only when it grips a hard surface. */
export function texture(a: GiftKind, b: Surface, sliding: number, rolling: number) {
  const material = softer(a, b);
  const roll = material === 'coin' && rolling > sliding;
  // Smooth rolling only gives soft objects a faint brushing sound.
  const speed = roll ? rolling : Math.max(sliding, rolling * .32);
  if (speed <= 35) return undefined;
  const drive = Math.min(1, (speed - 35) / 550);
  return {
    cue: roll ? 'rim' : textures[material],
    speed: (material === 'bubble' ? .88 : .66) + drive * .75,
    volume: (material === 'coin' ? .2 : .105) * drive ** .75,
  } as const;
}
