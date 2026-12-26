import { swiftOptions } from './swift.ts';
import { leanOptions, shadedOptions } from './lean.ts';
import { Visible } from './visible.ts';
import { projectedFragment } from './projected.ts';
import { FaceFilter } from './face.ts';

/** Loaded only on explicit experimental entry. No physics, audio or timing ownership. */
export async function openTrial(mode: 'swift' | 'geometry' | 'lean' | 'projected' | 'webgpu', detailed: boolean, onLost: () => void, prepass = true) {
  if (mode === 'webgpu') {
    const { openWebGPU } = await import('../../../../experiments/webgpu/landing-backend.mjs');
    return openWebGPU(detailed, onLost);
  }
  if (mode === 'swift') return new Visible(detailed, onLost, { ...swiftOptions, colorWork: prepass, shelfLabels: true }, true);
  if (mode === 'lean') {
    return new Visible(detailed, onLost, prepass ? leanOptions : shadedOptions, true);
  }
  return new Visible(detailed, onLost, {
    filter: mode === 'geometry' ? gl => new FaceFilter(gl) : undefined,
    fragment: projectedFragment,
  });
}
