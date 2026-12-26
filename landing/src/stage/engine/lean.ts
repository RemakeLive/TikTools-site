import { FaceFilter } from './face.ts';
import { projectedFragment } from './projected.ts';

// The live page, standalone library and replay must exercise the same code.
// Renderer installs the software filter only for single-sample motion passes.
export const leanOptions = {
  filter: (gl: WebGL2RenderingContext) => new FaceFilter(gl, true, true),
  fragment: projectedFragment,
  retain: true,
  colorWork: true,
  lanternWork: true,
  shadowWork: true,
} as const;

// Keep the opaque color and shadow passes. Only the optional extra depth
// draw on software is disabled, for matched comparisons on narrow views.
export const shadedOptions = { ...leanOptions, colorWork: false } as const;
