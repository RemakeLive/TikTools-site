/// <reference lib="webworker" />
import { decodeFrame, type Command, type Result } from './frame.ts';
import type { ModelPack } from './models.ts';
import { Renderer } from './renderer.ts';
import { leanOptions } from './lean.ts';

const scope = self as unknown as DedicatedWorkerGlobalScope;
const models = new Map<number, ModelPack>();
const pictures = new Map<number, WebGLTexture>();
const canvas = new OffscreenCanvas(1, 1);
let renderer: Renderer;
let exactSize = false;
const send = (result: Result, transfer: Transferable[] = []) => scope.postMessage(result, transfer);

scope.onmessage = async ({ data: command }: MessageEvent<Command>) => {
  try {
    switch (command.type) {
      case 'open':
        exactSize = command.bitmap === true;
        renderer = new Renderer({
          ...(exactSize ? leanOptions : {}),
          canvas, detailed: command.detailed,
          onLost: () => send({ type: 'error', message: 'WebGL context lost' }),
        });
        await renderer.compile();
        // Exercise both transport primitives before accepting any scene.
        // A browser can support worker GL yet reject bitmap export.
        const probe = canvas.transferToImageBitmap();
        try {
          const context = new OffscreenCanvas(1, 1).getContext('2d');
          if (!context) throw new Error('Worker 2D context unavailable');
          if (exactSize) {
            // Let the window verify that a real worker GL image transfers
            // into an unmounted bitmaprenderer before it binds a scene.
            send({ type: 'ready', lightweight: renderer.lightweight, probe }, [probe]);
            return;
          }
          context.drawImage(probe, 0, 0);
        } finally { probe.close(); }
        send({ type: 'ready', lightweight: renderer.lightweight });
        return;
      case 'model':
        models.set(command.id, command.pack);
        return;
      case 'picture': {
        const { bitmap, id } = command;
        // Restore the canvas source so UNPACK_FLIP_Y and premultiplication
        // follow the direct path. WebGL ignores those settings for ImageBitmap.
        try {
          const source = new OffscreenCanvas(bitmap.width, bitmap.height);
          source.getContext('2d')!.drawImage(bitmap, 0, 0);
          pictures.set(id, renderer.picture(source, pictures.get(id)));
        } finally { bitmap.close(); }
        return;
      }
      case 'delete':
        renderer.deletePicture(pictures.get(command.id));
        pictures.delete(command.id);
        return;
      case 'frame': {
        const { ticket, shot, width, height, resting, data } = command;
        // Bitmap presentation cannot crop. Shrink stale axes before render
        // grows the remaining ones, including between full-tier scenes.
        if (exactSize || renderer.lightweight) {
          if (canvas.width > width) canvas.width = width;
          if (canvas.height > height) canvas.height = height;
        }
        renderer.render(shot, decodeFrame(command, models, pictures), width, height, resting);
        const bitmap = canvas.transferToImageBitmap();
        send({ type: 'image', ticket, bitmap, data }, [bitmap, data.buffer]);
        return;
      }
    }
  } catch (error) {
    send({ type: 'error', message: error instanceof Error ? error.message : String(error) });
  }
};
