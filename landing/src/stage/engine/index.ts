/** Browser scene library. The compositor, model decoder and simulation do not depend on Vue. */
export { openBackend, type Backend } from './backend.ts';
export { FrameBudget, pixelRatio } from './resolution.ts';
export { decodePack, loadPackOnMain, type Mesh, type ModelPack } from './models.ts';
export { STRIDE, bounds, writeInstance, type PackedInstances } from './packed.ts';
export { pose, vec, type Affine, type Quat, type Vec3 } from './math.ts';
export type { Camera, Draw, Ground, Instance, Light, Picture, Shot } from './renderer.ts';
export type { Scene, Size, Progress } from './scene.ts';
export { FixedClock } from './clock.ts';
