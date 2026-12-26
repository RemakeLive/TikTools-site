import type { Visible } from '../../landing/src/stage/engine/visible.ts';

/** Studio consumes the same surface contract for both direct canvas backends. */
export function openWebGPU(detailed: boolean, onLost: () => void): Promise<Pick<Visible, keyof Visible> | null>;
