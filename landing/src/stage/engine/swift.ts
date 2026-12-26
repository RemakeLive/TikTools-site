import { leanOptions } from './lean.ts';
import { lightOptions } from './light.ts';
import { FaceFilter } from './face.ts';

// Both paths use full original meshes, PCF samples and material programs.
// Sample filters apply exclusively to lightweight, single-sample motion.
export const swiftOptions = {
  ...leanOptions,
  ...lightOptions,
  filter: (gl: WebGL2RenderingContext) => new FaceFilter(gl, true, true, true),
} as const;

export const packetOptions = {
  ...swiftOptions,
  filter: (gl: WebGL2RenderingContext) => new FaceFilter(gl, true, true, true, true),
} as const;
