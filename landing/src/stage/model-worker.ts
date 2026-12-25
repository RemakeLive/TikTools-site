/// <reference lib="webworker" />
import { loadPackOnMain } from './engine/models.ts';

const context = self as unknown as DedicatedWorkerGlobalScope;
context.onmessage = async (event: MessageEvent<string>) => {
  try {
    const pack = await loadPackOnMain(event.data);
    context.postMessage(pack, { transfer: [pack.vertices, pack.indices.buffer] });
  } catch (error) {
    context.postMessage({ error: error instanceof Error ? error.message : String(error) });
  }
};
