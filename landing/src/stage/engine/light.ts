import { projectedFragment } from './projected.ts';
import type { FragmentOptions } from './shaders.ts';

// Resolve every Vogel disk index when generating the material shaders. This
// keeps the PCF tap count, jitter and sum order intact on drivers that would
// otherwise interpret the loop and dynamically address DISK per fragment.
// Opt in separately from leanOptions so the original program stays measurable.
export function lightFragment(taps: number, plain = false, seed = false, options: FragmentOptions = {}): string {
  return projectedFragment(taps, plain, seed, { ...options, fixedDisk: true });
}

export const lightOptions = { fragment: lightFragment } as const;
