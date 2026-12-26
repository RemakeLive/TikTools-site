import { leanOptions, shadedOptions } from './lean.ts';
import { Visible } from './visible.ts';
import { projectedFragment } from './projected.ts';
import { FaceFilter } from './face.ts';

/** Loaded only on explicit experimental entry. No physics, audio or timing ownership. */
export async function openTrial(mode: 'geometry' | 'lean' | 'projected' | 'webgpu', detailed: boolean, onLost: () => void) {
  if (mode === 'webgpu') {
    const { openWebGPU } = await import('../../../../experiments/webgpu/landing-backend.mjs');
    return openWebGPU(detailed, onLost);
  }
  if (mode === 'lean') {
    const profile = new URLSearchParams(location.search).get('prepass') === 'off' ? shadedOptions : leanOptions;
    return new Visible(detailed, onLost, profile, true);
  }
  return new Visible(detailed, onLost, {
    filter: mode === 'geometry' ? gl => new FaceFilter(gl) : undefined,
    fragment: projectedFragment,
  });
}
