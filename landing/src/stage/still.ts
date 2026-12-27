import type { Renderer, Draw, Shot } from './engine/renderer.ts';
import type { Still } from './still-worker.ts';

export function stillSize(width: number, height: number, dpr: number) {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  // Only refine the lightweight software stage. Limit the extra surface to
  // one megapixel, including portrait orientations and fractional DPRs.
  const scale = Math.min(dpr, 3, 1200 / Math.max(width, height), Math.sqrt(1_000_000 / (width * height)));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/** One optional job per settled pose. Stop the job itself on new input,
 * including during compilation. Never let its failure replace the live scene. */
export class StillJob {
  private worker?: Worker;
  private timer?: ReturnType<typeof setTimeout>;
  private canceled = false;

  constructor(renderer: Renderer, frame: { shot: Shot; draws: Draw[] }, width: number, height: number, show: (image: ImageBitmap) => void) {
    this.timer = setTimeout(async () => {
      const textures: ImageBitmap[] = [];
      try {
        this.timer = setTimeout(() => this.cancel(), 6000);
        const draws: Still['draws'] = [];
        for (const { picture, ...draw } of frame.draws) {
          if (!picture) {
            draws.push(draw);
            continue;
          }
          const source = renderer.sources.get(picture.texture);
          if (!source) return this.cancel();
          // WebGL ignores UNPACK_FLIP_Y_WEBGL for ImageBitmap sources.
          const texture = await createImageBitmap(source, { imageOrientation: 'flipY', premultiplyAlpha: 'none' });
          textures.push(texture);
          if (this.canceled) return;
          draws.push({ ...draw, picture: { ...picture, texture } });
        }
        const worker = new Worker(new URL('./still-worker.ts', import.meta.url), { type: 'module' });
        this.worker = worker;
        worker.onerror = event => {
          event.preventDefault();
          this.cancel();
        };
        worker.onmessageerror = () => this.cancel();
        worker.onmessage = ({ data }: MessageEvent<ImageBitmap | null>) => {
          try {
            if (!this.canceled && data && data.width === width && data.height === height) show(data);
          } finally {
            data?.close();
            this.cancel();
          }
        };
        worker.postMessage({ width, height, shot: frame.shot, draws } satisfies Still, textures);
      } catch {
        this.cancel();
      } finally {
        for (const texture of textures) texture.close();
      }
    }, 450);
  }

  cancel(): void {
    this.canceled = true;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.worker?.terminate();
    this.worker = undefined;
  }
}
