import { bounds, STRIDE, writeInstance } from './packed.ts';
import type { ModelPack } from './models.ts';
import type { Draw, Picture, Shot } from './renderer.ts';

interface Group {
  model: number;
  mesh: string;
  offset: number;
  count: number;
  casts?: boolean;
  glass?: boolean;
  picture?: Picture;
}

export interface Frame {
  type: 'frame';
  ticket: number;
  width: number;
  height: number;
  resting: boolean;
  shot: Shot;
  groups: Group[];
  data: Float32Array<ArrayBuffer>;
}

export type Command =
  | { type: 'open'; detailed: boolean; bitmap?: boolean }
  | { type: 'model'; id: number; pack: ModelPack }
  | { type: 'picture'; id: number; bitmap: ImageBitmap }
  | { type: 'delete'; id: number }
  | Frame;

export type Result =
  | { type: 'ready'; lightweight: boolean; probe?: ImageBitmap }
  | { type: 'error'; message: string }
  | { type: 'image'; ticket: number; bitmap: ImageBitmap; data: Frame['data'] };

/** Mesh data crosses once per model, then only a shot, ranges and one transferable
 * transform array per frame. The sender can immediately mutate its own instances. */
export class FrameEncoder {
  private readonly models = new WeakMap<ModelPack, number>();
  private nextModel = 0;
  private readonly free: Frame['data'][] = [];

  constructor(private readonly send: (command: Command, transfer: Transferable[]) => void) {}

  recycle(data: Frame['data']): void {
    if (this.free.length < 4) this.free.push(data);
  }

  submit(ticket: number, shot: Shot, draws: Draw[], width: number, height: number, resting: boolean): void {
    let count = 0;
    for (const draw of draws) {
      if (draw.picture?.layers) throw Error('Texture layers cannot cross the worker boundary');
      if (draw.motion) throw Error('GPU motion cannot cross the worker boundary');
      if (draw.packed) {
        bounds(draw.packed);
        if (draw.instances.length) throw new Error('Ambiguous instance data');
      }
      count += draw.packed?.count ?? draw.instances.length;
    }
    let data = this.free.pop();
    if (!data || data.length < count * STRIDE) data = new Float32Array(Math.max(64, count) * STRIDE);
    const groups: Group[] = [];
    let offset = 0;
    for (const { pack, mesh, instances, packed, picture, casts, glass } of draws) {
      let model = this.models.get(pack);
      if (model === undefined) {
        model = this.nextModel++;
        this.send({ type: 'model', id: model, pack }, []);
        this.models.set(pack, model);
      }
      const n = packed?.count ?? instances.length;
      groups.push({ model, mesh: mesh.name, count: n, offset, picture, casts, glass });
      if (packed) {
        const start = (packed.offset ?? 0) * STRIDE;
        data.set(packed.data.subarray(start, start + n * STRIDE), offset * STRIDE);
        offset += n;
      } else {
        for (const instance of instances) writeInstance(data, offset++ * STRIDE, instance);
      }
    }
    this.send({ type: 'frame', ticket, shot, groups, data, width, height, resting }, [data.buffer]);
  }
}

export function decodeFrame(frame: Frame, packs: Map<number, ModelPack>, textures: Map<number, WebGLTexture>): Draw[] {
  return frame.groups.map(({ model, mesh, count, offset, picture, casts, glass }) => {
    const pack = packs.get(model);
    const geometry = pack?.meshes.get(mesh);
    if (!pack || !geometry) throw new Error('Unknown model or mesh');
    if (picture) {
      const texture = typeof picture.texture === 'number' && textures.get(picture.texture);
      if (!texture) throw new Error('Unknown picture');
      picture = { ...picture, texture };
    }
    return { pack, mesh: geometry, instances: [], packed: { data: frame.data, offset, count }, casts, glass, picture };
  });
}
