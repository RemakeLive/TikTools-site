export { LabelAtlas, MAX_LABELS } from '@stage/engine/labels.ts';
export { swiftOptions, packetOptions } from '@stage/engine/swift.ts';
// Framework-free ESM entry. Assets, clocks and user preferences are supplied by the host.
export { Renderer, InstanceStream } from '@stage/engine/renderer.ts';
export { leanOptions, shadedOptions } from '@stage/engine/lean.ts';
export { FaceFilter } from '@stage/engine/face.ts';
export { ScreenLod } from '@stage/engine/lod.ts';
export { projectedFragment } from '@stage/engine/projected.ts';
export { decodePack, loadPackOnMain, VERTEX_BYTES, POSITION_STEPS } from '@stage/engine/models.ts';
export { STRIDE, writeInstance } from '@stage/engine/packed.ts';
export { vec, pose, turn, place, normalize } from '@stage/engine/math.ts';
export { studioLight, hex } from '@stage/look.ts';
export { OrbitMotion } from '@stage/engine/orbit.ts';
export { orbitGrid } from './orbit-grid.mjs';
export { grid, gridShot } from '../../scripts/engine-bench/grid.mjs';
export { createStage } from '../webgpu/stage.mjs';
export { gridPack } from '../webgpu/stage-limit.mjs';
