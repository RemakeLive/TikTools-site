import type { Draw, Shot } from './renderer.ts';

export interface Size { width: number; height: number }

export type Progress = 'move' | 'work' | 'rest';

export interface Scene {
  update(dt: number, calm: boolean, elapsed?: number): Progress;
  shoot(size: Size): { shot: Shot; draws: Draw[] };
  /** True when a correct picture of the scene cannot be empty. */
  solid?(): boolean;
  enter?(): void;
  leave?(): void;
  resize?(size: Size): void;
}
