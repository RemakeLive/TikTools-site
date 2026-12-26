import { loadPackOnMain, type ModelPack } from './engine/models.ts';

/** Move decompression and model decoding off the UI thread where available.
 * The worker transfers the exact buffers, with a main-thread fallback for
 * browsers that do not allow module workers. */
export async function loadPack(url: string): Promise<ModelPack> {
  if (typeof Worker !== 'function') return loadPackOnMain(url);
  let worker: Worker | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    worker = new Worker(new URL('./model-worker.ts', import.meta.url), { type: 'module' });
    const task = worker;
    return await new Promise<ModelPack>((resolve, reject) => {
      task.onmessage = (event: MessageEvent<ModelPack | { error: string }>) => {
        if ('error' in event.data) reject(new Error(event.data.error));
        else resolve(event.data);
      };
      task.onerror = () => reject(new Error('Model worker failed'));
      task.onmessageerror = () => reject(new Error('Model worker message failed'));
      timeout = setTimeout(() => reject(new Error('Model worker timed out')), 30_000);
      task.postMessage(new URL(url, location.href).href);
    });
  } catch {
    return loadPackOnMain(url);
  } finally {
    clearTimeout(timeout);
    worker?.terminate();
  }
}
