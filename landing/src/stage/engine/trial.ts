import { Visible } from './visible.ts';
import { projectedFragment } from './projected.ts';
import { FaceFilter } from './face.ts';

/** Loaded only on explicit experimental entry. No physics, audio or timing ownership. */
export async function openTrial(mode: 'geometry' | 'lean' | 'projected' | 'webgpu', detailed: boolean, onLost: () => void) {
  if (mode === 'webgpu') {
    const { openWebGPU } = await import('../../../../experiments/webgpu/landing-backend.mjs');
    return openWebGPU(detailed, onLost);
  }
  return new Visible(detailed, onLost, {
    filter: mode === 'geometry' || mode === 'lean' ? gl => new FaceFilter(gl, mode === 'lean', mode === 'lean') : undefined,
    retain: mode === 'lean',
    colorWork: mode === 'lean',
    lanternWork: mode === 'lean',
    shadowWork: mode === 'lean',
    fragment: projectedFragment,
  }, mode === 'lean');
}
