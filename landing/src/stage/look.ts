import { vec, type Vec3 } from './engine/math.ts';
import type { Light } from './engine/renderer.ts';

const linear = (channel: number): number => (channel / 255) ** 2.2;

export function hex(color: string): Vec3 {
  const rgb = parseInt(color.slice(1), 16);
  return vec(linear(rgb >> 16), linear((rgb >> 8) & 255), linear(rgb & 255));
}

export function studioLight(floor: Vec3, dark: boolean, change: Partial<Light> = {}): Light {
  return {
    key: vec(-.5, .95, .72),
    keyColor: vec(2.1, 2.02, 1.92),
    sky: dark ? vec(.34, .36, .46) : vec(.62, .66, .74),
    floor,
    boxes: dark ? vec(1.9, 1.7, 1.9) : vec(2.1, 1.2, .9),
    exposure: dark ? .84 : .9,
    softness: 6,
    ...change,
  };
}
