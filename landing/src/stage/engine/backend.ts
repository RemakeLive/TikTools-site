import { FrameEncoder, type Result } from './frame.ts';
import type { Draw, Picture, Shot } from './renderer.ts';

type Texture = Picture['texture'];
type Present = (paint: (target: CanvasRenderingContext2D) => void) => void;

export interface Backend {
  readonly threaded: boolean;
  readonly lightweight: boolean;
  picture(source: HTMLCanvasElement, previous?: Texture): Texture;
  deletePicture(texture?: Texture): void;
  submit(shot: Shot, draws: Draw[], width: number, height: number, resting: boolean, present: Present): void | (() => void);
  dispose(): void;
}

const TIMEOUT = 10_000;

class Threaded implements Backend {
  readonly threaded = true;
  private ticket = 0;
  private handle = 0;
  private readonly encoder = new FrameEncoder((message, transfer) => this.worker.postMessage(message, transfer));
  private readonly queue = new Map<number, { present: Present; width: number; height: number; timeout: number }>();

  constructor(private readonly worker: Worker, readonly lightweight: boolean, private readonly lost: () => void) {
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

async function startWorker(detailed: boolean, onLost: () => void): Promise<Backend> {
  const worker = new Worker(new URL('./render-worker.ts', import.meta.url), { type: 'module', name: 'scene-renderer' });
  let timer: number | undefined;
  try {
    const lightweight = await new Promise<boolean>((resolve, reject) => {
      const failed = () => reject(new Error('Worker renderer unavailable'));
      worker.onerror = worker.onmessageerror = failed;
      worker.onmessage = ({ data }: MessageEvent<Result>) => data.type === 'ready' ? resolve(data.lightweight) : failed();
      timer = window.setTimeout(failed, TIMEOUT);
      worker.postMessage({ type: 'open', detailed });
    });
    return new Threaded(worker, lightweight, onLost);
  } catch (error) {
    worker.terminate();
    throw error;
  } finally { clearTimeout(timer); }
}

/** One renderer per page, including when module workers are unavailable or denied. */
export async function openBackend(detailed: boolean, onLost: () => void, threaded = true): Promise<Backend> {
  if (threaded && typeof Worker === 'function' && typeof OffscreenCanvas === 'function' &&
      typeof OffscreenCanvas.prototype.transferToImageBitmap === 'function') {
    try { return await startWorker(detailed, onLost); }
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
      present(target => renderer.present(target, width, height));
    },
    dispose: () => renderer.dispose(),
  };
}
