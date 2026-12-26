import { LabelAtlas, MAX_LABELS } from './labels.ts';
import { visibleRow } from './probe.ts';
import { Renderer, type Draw, type Picture, type Shot } from './renderer.ts';

type Texture = Picture['texture'];
type Present = (paint: () => void) => void;
// The alert overlay can add a fourth pit to the six regular canvases.
const MAX_CONTEXTS = 7;

interface Surface {
  renderer: Renderer;
  labels?: LabelAtlas;
  textures: Map<number, WebGLTexture>;
  compiling?: Promise<void>;
  detachAbort?: () => void;
}

/**
 * One WebGL context per mounted stage. Meshes and picture sources are shared
 * on the CPU, but a texture handle must resolve against the drawing context.
 * Only upload a picture in a context that actually draws it.
 */
export class Visible {
  readonly threaded = false;
  readonly checkRow?: typeof visibleRow;
  readonly warm?: (canvas: HTMLCanvasElement, signal: AbortSignal) => void;
  readonly whenReady?: (canvas: HTMLCanvasElement, observe: () => void) => void;
  private software?: boolean;
  get lightweight(): boolean { return this.software ??= Renderer.probeLightweight(); }
  private readonly slots = new Map<HTMLCanvasElement, Surface>();
  private readonly pictures = new Map<number, HTMLCanvasElement>();
  private handle = 0;
  private disposed = false;

  constructor(
    private readonly detailed: boolean,
    private readonly onLost: () => void,
    private readonly options: Pick<ConstructorParameters<typeof Renderer>[0], 'filter' | 'fragment' | 'retain' | 'shadowWork' | 'colorWork' | 'lanternWork'> & { shelfLabels?: boolean } = {},
    warm = false,
  ) {
    if (!warm) {
      this.software = Renderer.probeLightweight();
      return;
    }
    this.checkRow = visibleRow;
    this.whenReady = (canvas, observe) => {
      const slot = this.slots.get(canvas);
      if (!slot) return;
      const ready = () => { if (this.slots.get(canvas) === slot) observe(); };
      if (slot.compiling) void slot.compiling.then(ready);
      else ready();
    };
    this.warm = (canvas, signal) => {
      if (signal.aborted) return;
      // The story runs on both tiers. Its actual context can tell us whether
      // the other scenes are affordable, without creating a throwaway one.
      const slot = this.create(canvas);
      this.software ??= slot.renderer.lightweight;
      const abort = () => this.unmount(canvas);
      signal.addEventListener('abort', abort, { once: true });
      slot.detachAbort = () => signal.removeEventListener('abort', abort);
    };
  }

  mount(canvas: HTMLCanvasElement): void {
    const existing = this.slots.get(canvas);
    if (existing && !existing.detachAbort) throw new Error('Visible WebGL surface already mounted');
    const slot = existing ?? this.create(canvas);
    slot.detachAbort?.();
    slot.detachAbort = undefined;
    // Renderer issued linkProgram at construction. Ask for status only once
    // the scene is ready, as drivers without parallel compile can block here.
    slot.compiling = slot.renderer.compile().then(() => {
      if (slot.labels && !slot.renderer.supportsLayers) {
        slot.labels.invalidate();
        slot.labels = undefined;
      }
      slot.compiling = undefined;
    }, () => this.fail(canvas, slot));
  }

  private fail(canvas: HTMLCanvasElement, slot: Surface): void {
    if (this.slots.get(canvas) !== slot) return;
    this.dispose();
    this.onLost();
  }

  private create(canvas: HTMLCanvasElement): Surface {
    if (this.disposed || this.slots.has(canvas) || this.slots.size >= MAX_CONTEXTS) {
      throw new Error('Visible WebGL surface unavailable');
    }
    const layered = this.options.shelfLabels && canvas.hasAttribute('data-cartridge-labels');
    const renderer = new Renderer({ ...this.options, layers: layered ? MAX_LABELS : undefined, canvas, detailed: this.detailed, onLost: () => this.fail(canvas, slot) });
    const slot: Surface = { renderer, textures: new Map() };
    if (layered) slot.labels = new LabelAtlas(renderer.gl);
    this.slots.set(canvas, slot);
    try { if (this.warm) renderer.warmLinks(); }
    catch (error) { this.unmount(canvas); throw error; }
    return slot;
  }

  unmount(canvas: HTMLCanvasElement): void {
    const slot = this.slots.get(canvas);
    if (!slot) return;
    this.slots.delete(canvas);
    slot.detachAbort?.();
    slot.labels?.invalidate();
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
    const old = this.pictures.get(id);
    if (old) for (const slot of this.slots.values()) slot.labels?.changed(old);
    this.pictures.set(id, source);
    for (const { renderer, textures } of this.slots.values()) {
      const existing = textures.get(id);
      if (existing) renderer.picture(source, existing);
    }
    return id;
  }

  deletePicture(texture?: Texture): void {
    if (typeof texture !== 'number') return;
    const old = this.pictures.get(texture);
    if (old) for (const slot of this.slots.values()) slot.labels?.invalidate(old);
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
    if (!slot || slot.detachAbort) throw new Error('Missing WebGL surface');
    const submit = () => {
      if (this.slots.get(canvas) !== slot) return;
      // Loss can precede webglcontextlost. Never acknowledge a missing
      // picture or dispatch its impact cues in that interval.
      if (slot.renderer.lost) { this.fail(canvas, slot); return; }
      // Studio checks visibility and generation before calling paint. A stale
      // frame must neither resize the canvas nor replace the displayed image.
      present(() => {
        if (canvas.width > width) canvas.width = width;
        if (canvas.height > height) canvas.height = height;
        if (canvas.width < width) canvas.width = width;
        if (canvas.height < height) canvas.height = height;
        const resolved = slot.labels?.batch(draws, this.pictures, shot, width / height)
          ?? (draws.some(draw => draw.picture) ? draws.map(draw => this.resolve(slot, draw)) : draws);
        slot.renderer.render(shot, resolved, width, height, resting);
      });
    };
    if (slot.compiling) void slot.compiling.then(submit);
    else submit();
  }
}
