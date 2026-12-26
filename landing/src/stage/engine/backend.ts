import { FrameEncoder, type Result } from './frame.ts';
import type { Draw, Picture, Shot } from './renderer.ts';

type Texture = Picture['texture'];
export type Target = CanvasRenderingContext2D | ImageBitmapRenderingContext;
type Present = (paint: (target: Target) => void) => void;

export interface Backend {
  readonly threaded: boolean;
  readonly lightweight: boolean;
  readonly bitmap?: boolean;
  picture(source: HTMLCanvasElement, previous?: Texture): Texture;
  deletePicture(texture?: Texture): void;
  submit(shot: Shot, draws: Draw[], width: number, height: number, resting: boolean, present: Present): void | (() => void);
  dispose(): void;
}

const TIMEOUT = 10_000;

function supportsBitmap(probe: ImageBitmap): boolean {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const target = canvas.getContext('bitmaprenderer');
    if (!target) return false;
    target.transferFromImageBitmap(probe);
    return true;
  } catch { return false; }
  finally { probe.close(); }
}

export function openTarget(canvas: HTMLCanvasElement, bitmap = false): Target {
  if (bitmap) {
    try {
      const target = canvas.getContext('bitmaprenderer');
      if (target) return target;
    } catch { /* No context bound. Fall back to the worker copy. */ }
  }
  const target = canvas.getContext('2d');
  if (!target) throw new Error('2D canvas is not available');
  return target;
}

class Threaded implements Backend {
  readonly threaded = true;
  private ticket = 0;
  private handle = 0;
  private readonly encoder = new FrameEncoder((message, transfer) => this.worker.postMessage(message, transfer));
  private readonly queue = new Map<number, { present: Present; width: number; height: number; timeout: number }>();

  constructor(private readonly worker: Worker, readonly lightweight: boolean, private readonly lost: () => void, readonly bitmap: boolean) {
    worker.onmessage = ({ data: reply }: MessageEvent<Result>) => {
      if (reply.type !== 'image') { this.fail(); return; }
      const { ticket, bitmap, data } = reply;
      try {
        this.encoder.recycle(data);
        const pending = this.queue.get(ticket);
        if (!pending) return;
        this.queue.delete(ticket);
        clearTimeout(pending.timeout);
        const { width, height } = pending;
        pending.present(target => {
          if ('transferFromImageBitmap' in target) {
            if (bitmap.width !== width || bitmap.height !== height) throw new Error('Unexpected worker image size');
            target.transferFromImageBitmap(bitmap);
            return;
          }
          target.clearRect(0, 0, width, height);
          target.drawImage(bitmap, 0, bitmap.height - height, width, height, 0, 0, width, height);
        });
      } finally { bitmap.close(); }
    };
    worker.onerror = worker.onmessageerror = () => this.fail();
  }

  private fail(): void {
    this.dispose();
    this.lost();
  }

  dispose(): void {
    this.worker.terminate();
    for (const { timeout } of this.queue.values()) clearTimeout(timeout);
    this.queue.clear();
  }

  picture(source: HTMLCanvasElement, previous?: Texture): number {
    const id = typeof previous === 'number' ? previous : ++this.handle;
    const copy = new OffscreenCanvas(source.width, source.height);
    copy.getContext('2d')!.drawImage(source, 0, 0);
    const bitmap = copy.transferToImageBitmap();
    this.worker.postMessage({ type: 'picture', id, bitmap }, [bitmap]);
    return id;
  }

  deletePicture(texture?: Texture): void {
    if (typeof texture === 'number') this.worker.postMessage({ type: 'delete', id: texture });
  }

  submit(shot: Shot, draws: Draw[], width: number, height: number, resting: boolean, present: Present): () => void {
    const ticket = ++this.ticket;
    this.encoder.submit(ticket, shot, draws, width, height, resting);
    const timeout = window.setTimeout(() => this.fail(), TIMEOUT);
    this.queue.set(ticket, { present, width, height, timeout });
    return () => {
      clearTimeout(timeout);
      this.queue.delete(ticket);
    };
  }
}

async function startWorker(detailed: boolean, onLost: () => void, bitmap: boolean): Promise<Backend> {
  const worker = new Worker(new URL('./render-worker.ts', import.meta.url), { type: 'module', name: 'scene-renderer' });
  let timer: number | undefined;
  try {
    const ready = await new Promise<Extract<Result, { type: 'ready' }>>((resolve, reject) => {
      const failed = () => reject(new Error('Worker renderer unavailable'));
      worker.onerror = worker.onmessageerror = failed;
      worker.onmessage = ({ data }: MessageEvent<Result>) => data.type === 'ready' ? resolve(data) : failed();
      // Some software drivers need over 10 s for cold linking. Stay below
      // the stage's 15 s opening deadline while keeping frame timeouts short.
      timer = window.setTimeout(failed, bitmap ? 14_000 : TIMEOUT);
      worker.postMessage({ type: 'open', detailed, bitmap });
    });
    const direct = ready.probe ? supportsBitmap(ready.probe) : false;
    return new Threaded(worker, ready.lightweight, onLost, direct);
  } catch (error) {
    worker.terminate();
    throw error;
  } finally { clearTimeout(timer); }
}

/** One renderer per page, including when module workers are unavailable or denied. */
export async function openBackend(detailed: boolean, onLost: () => void, threaded: boolean | 'bitmap' = true): Promise<Backend> {
  if (threaded && typeof Worker === 'function' && typeof OffscreenCanvas === 'function' &&
      typeof OffscreenCanvas.prototype.transferToImageBitmap === 'function') {
    try { return await startWorker(detailed, onLost, threaded === 'bitmap'); }
    catch { /* Try a window context before falling back to the still images. */ }
  }
  const { Renderer } = await import('./renderer.ts');
  const renderer = new Renderer({ detailed, onLost });
  try { await renderer.compile(); }
  catch (error) { renderer.dispose(); throw error; }
  return {
    threaded: false,
    lightweight: renderer.lightweight,
    picture: (source, previous) => renderer.picture(source, typeof previous === 'number' ? undefined : previous),
    deletePicture: texture => { if (typeof texture !== 'number') renderer.deletePicture(texture); },
    submit(shot, draws, width, height, resting, present) {
      renderer.render(shot, draws, width, height, resting);
      present(target => {
        if ('transferFromImageBitmap' in target) throw new Error('Window renderer requires a 2D canvas');
        renderer.present(target, width, height);
      });
    },
    dispose: () => renderer.dispose(),
  };
}
