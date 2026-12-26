import { leanOptions } from './lean.ts';
import { lightOptions } from './light.ts';
import { FaceFilter } from './face.ts';

// Both paths use full original meshes, PCF samples and material programs.
// The renderer never installs the sample filters on accelerated adapters.
export const swiftOptions = {
  ...leanOptions,
  ...lightOptions,
  filter: (gl: WebGL2RenderingContext) => new FaceFilter(gl, true, true, true),
} as const;

export const packetOptions = {
  ...swiftOptions,
  filter: (gl: WebGL2RenderingContext) => new FaceFilter(gl, true, true, true, true),
} as const;
