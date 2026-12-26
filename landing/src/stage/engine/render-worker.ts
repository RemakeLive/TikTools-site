/// <reference lib="webworker" />
import { decodeFrame, type Command, type Result } from './frame.ts';
import type { ModelPack } from './models.ts';
import { Renderer } from './renderer.ts';

const scope = self as unknown as DedicatedWorkerGlobalScope;
const models = new Map<number, ModelPack>();
const pictures = new Map<number, WebGLTexture>();
const canvas = new OffscreenCanvas(1, 1);
let renderer: Renderer;
const send = (result: Result, transfer: Transferable[] = []) => scope.postMessage(result, transfer);

scope.onmessage = async ({ data: command }: MessageEvent<Command>) => {
  try {
    switch (command.type) {
      case 'open':
        renderer = new Renderer({
          canvas, detailed: command.detailed,
          onLost: () => send({ type: 'error', message: 'WebGL context lost' }),
        });
        await renderer.compile();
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
