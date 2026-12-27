/// <reference lib="webworker" />
import { Renderer, type Draw, type Picture, type Shot } from './engine/renderer.ts';

export interface Still {
  width: number;
  height: number;
  shot: Shot;
  draws: Array<Omit<Draw, 'picture'> & { picture?: Omit<Picture, 'texture'> & { texture: ImageBitmap } }>;
}

const worker = self as unknown as DedicatedWorkerGlobalScope;
worker.onmessage = async ({ data }: MessageEvent<Still>) => {
  try {
    const { width, height, shot, draws } = data;
    const canvas = new OffscreenCanvas(width, height);
    const renderer = new Renderer({ canvas, detailed: false, onLost: () => worker.postMessage(null) });
    await renderer.compile();
    const scene = draws.map(({ picture, ...draw }) => ({
      ...draw,
      picture: picture && { ...picture, texture: renderer.picture(picture.texture) },
    }));
    await renderer.render(shot, scene, width, height, true, true);
    if (renderer.lost) throw Error('Lost still context');
    const result = canvas.transferToImageBitmap();
    // A browser may accept the context but return a transparent bitmap.
    // Check on the worker before replacing the already usable still.
    const probe = new OffscreenCanvas(24, 24).getContext('2d', { willReadFrequently: true })!;
    probe.drawImage(result, 0, 0, 24, 24);
    const pixels = probe.getImageData(0, 0, 24, 24).data;
    if (!pixels.some((alpha, i) => i % 4 === 3 && alpha > 8)) throw Error('Empty still');
    worker.postMessage(result, [result]);
  } catch {
    worker.postMessage(null);
  }
};
