import { Renderer, type Draw, type Picture, type Shot } from './renderer.ts';

type Texture = Picture['texture'];
type Present = (paint: () => void) => void;
// The landing mounts six canvases over a full visit, including three pits.
const MAX_CONTEXTS = 6;

interface Surface {
  renderer: Renderer;
  textures: Map<number, WebGLTexture>;
  compiling?: Promise<void>;
}

/**
 * One WebGL context per mounted stage. Meshes and picture sources are shared
 * on the CPU, but a texture handle must resolve against the drawing context.
 * Only upload a picture in a context that actually draws it.
 */
export class Visible {
  readonly threaded = false;
  readonly lightweight = Renderer.probeLightweight();
  private readonly slots = new Map<HTMLCanvasElement, Surface>();
  private readonly pictures = new Map<number, HTMLCanvasElement>();
  private handle = 0;
  private disposed = false;

  constructor(
    private readonly detailed: boolean,
    private readonly onLost: () => void,
    private readonly options: Pick<ConstructorParameters<typeof Renderer>[0], 'filter' | 'fragment'> = {},
  ) {}

  mount(canvas: HTMLCanvasElement): void {
    if (this.disposed || this.slots.has(canvas) || this.slots.size >= MAX_CONTEXTS) {
      throw new Error('Visible WebGL surface unavailable');
    }
    const fail = () => {
      if (this.slots.get(canvas) !== slot) return;
      this.dispose();
      this.onLost();
    };
    const renderer = new Renderer({ ...this.options, canvas, detailed: this.detailed, onLost: fail });
    const slot: Surface = { renderer, textures: new Map() };
    this.slots.set(canvas, slot);
    slot.compiling = renderer.compile().then(() => { slot.compiling = undefined; }, fail);
  }

  unmount(canvas: HTMLCanvasElement): void {
    const slot = this.slots.get(canvas);
    if (!slot) return;
    this.slots.delete(canvas);
    slot.renderer.dispose();
    slot.textures.clear();
  }

  dispose(): void {
    this.disposed = true;
    for (const canvas of this.slots.keys()) this.unmount(canvas);
    this.pictures.clear();
  }

  picture(source: HTMLCanvasElement, previous?: Texture): number {
    const id = typeof previous === 'number' ? previous : ++this.handle;
    this.pictures.set(id, source);
    for (const { renderer, textures } of this.slots.values()) {
      const existing = textures.get(id);
      if (existing) renderer.picture(source, existing);
    }
    return id;
  }

  deletePicture(texture?: Texture): void {
    if (typeof texture !== 'number') return;
    this.pictures.delete(texture);
    for (const { renderer, textures } of this.slots.values()) {
      renderer.deletePicture(textures.get(texture));
      textures.delete(texture);
    }
  }

  private resolve({ renderer, textures }: Surface, draw: Draw): Draw {
    const { picture } = draw;
    if (!picture) return draw;
    const id = picture.texture;
    if (typeof id !== 'number') throw new Error('Expected a shared picture handle');
    let texture = textures.get(id);
    if (!texture) {
      const source = this.pictures.get(id);
      if (!source) throw new Error('Unknown picture');
      texture = renderer.picture(source);
      textures.set(id, texture);
    }
    return { ...draw, picture: { ...picture, texture } };
  }

  submit(canvas: HTMLCanvasElement, shot: Shot, draws: Draw[], width: number, height: number, resting: boolean, present: Present): void {
    const slot = this.slots.get(canvas);
    if (!slot) throw new Error('Missing WebGL surface');
    const submit = () => {
      if (this.slots.get(canvas) !== slot) return;
      // Studio checks visibility and generation before calling paint. A stale
      // frame must neither resize the canvas nor replace the displayed image.
      present(() => {
        if (canvas.width > width) canvas.width = width;
        if (canvas.height > height) canvas.height = height;
        if (canvas.width < width) canvas.width = width;
        if (canvas.height < height) canvas.height = height;
        const resolved = draws.some(draw => draw.picture) ? draws.map(draw => this.resolve(slot, draw)) : draws;
        slot.renderer.render(shot, resolved, width, height, resting);
      });
    };
    if (slot.compiling) void slot.compiling.then(submit);
    else submit();
  }
}
