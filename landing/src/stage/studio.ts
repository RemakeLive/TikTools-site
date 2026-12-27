import { StillJob, stillSize } from './still.ts';
import { watch } from 'vue';
import { FrameBudget, pixelRatio } from './engine/resolution.ts';
import type { ModelPack } from './engine/models.ts';
import { loadPack } from './model-loader.ts';
import { calm, dark } from './motion.ts';
import type { Scene, Size } from './engine/scene.ts';
import { Renderer } from './engine/renderer.ts';
import giftsUrl from './models/gifts.bin?url';
import machineUrl from './models/machine.bin?url';
import shelfUrl from './models/shelf.bin?url';

const packUrls = { gifts: giftsUrl, machine: machineUrl, shelf: shelfUrl };
export type PackName = keyof typeof packUrls;

interface Slot {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  scene: Scene;
  size: Size;
  quality?: number;
  budget: FrameBudget;
  still?: StillJob;
  refined?: boolean;
  contacts: Array<() => void>;
  visible: boolean;
  dirty: boolean;
  /** Painted frames that came out empty; undefined once one shows something. */
  blank: number | undefined;
  onFailure: () => void;
}

export interface Stage {
  wake(): void;
  readonly predicting: boolean;
  contact(play: () => void): void;
  dispose(): void;
}

const BLANK_FRAMES = 6;
const MAX_STEP = .05;

export class Studio {
  readonly renderer: Renderer;
  private readonly packs = new Map<PackName, Promise<ModelPack>>();
  private readonly slots = new Map<Element, Slot>();
  private frame = 0;
  private last = 0;
  private stalled = 0;
  private readonly views = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const slot = this.slots.get(target);
      if (!slot || slot.visible === isIntersecting) continue;
      slot.visible = isIntersecting;
      this.trySlot(slot, () => {
        if (isIntersecting) {
          this.fit(slot);
          slot.scene.enter?.();
        } else {
          this.cancelStill(slot);
          slot.scene.leave?.();
          slot.canvas.width = slot.canvas.height = 1;
        }
      });
    }
    this.wake();
  }, { rootMargin: '12% 0%' });
  private readonly sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const slot = this.slots.get(target);
      if (slot?.visible) this.trySlot(slot, () => this.fit(slot));
    }
    this.wake();
  });

  constructor(onLost: () => void) {
    this.renderer = new Renderer({ detailed: matchMedia('(min-width: 760px)').matches, onLost });
    watch([calm, dark], () => this.repaint());
    // Moving between monitors can change DPR without resizing any CSS box.
    const watchDensity = () => {
      matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => {
        for (const slot of this.slots.values()) {
          if (slot.visible) this.trySlot(slot, () => this.fit(slot));
        }
        this.wake();
        watchDensity();
      }, { once: true });
    };
    watchDensity();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        for (const slot of this.slots.values()) this.cancelStill(slot);
        cancelAnimationFrame(this.frame);
        this.frame = 0;
      } else {
        this.repaint();
      }
    });
  }

  pack(name: PackName): Promise<ModelPack> {
    let pack = this.packs.get(name);
    if (!pack) this.packs.set(name, pack = loadPack(packUrls[name]));
    return pack;
  }

  mount(canvas: HTMLCanvasElement, scene: Scene, onFailure: () => void): Stage {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas is not available');
    const slot: Slot = {
      canvas, context, scene, size: { width: 0, height: 0 },
      budget: new FrameBudget(), contacts: [], visible: false, dirty: true, blank: 0, onFailure,
    };
    this.slots.set(canvas, slot);
    try { this.fit(slot); }
    catch (error) { this.unmount(slot); throw error; }
    this.sizes.observe(canvas);
    this.views.observe(canvas);
    const studio = this;
    return {
      get predicting() { return studio.stalled === 0; },
      contact: play => {
        if (this.stalled) slot.contacts.push(play);
        else play();
      },
      wake: () => {
        if (this.slots.get(canvas) !== slot) return;
        this.cancelStill(slot);
        slot.dirty = true;
        if (slot.visible) this.wake();
      },
      dispose: () => this.unmount(slot),
    };
  }

  private unmount(slot: Slot): void {
    if (this.slots.get(slot.canvas) !== slot) return;
    this.cancelStill(slot);
    this.slots.delete(slot.canvas);
    this.sizes.unobserve(slot.canvas);
    this.views.unobserve(slot.canvas);
  }

  private trySlot(slot: Slot, run: () => void): void {
    try { run(); }
    catch {
      this.unmount(slot);
      slot.onFailure();
    }
  }

  repaint(): void {
    for (const slot of this.slots.values()) {
      this.cancelStill(slot);
      slot.dirty = true;
    }
    this.wake();
  }

  private fit(slot: Slot, width = slot.canvas.clientWidth, height = slot.canvas.clientHeight): void {
    this.cancelStill(slot);
    slot.refined = false;
    const { canvas, size } = slot;
    const ratio = pixelRatio(width, height, devicePixelRatio, this.renderer.lightweight, slot.quality);
    const pixelsWide = Math.max(1, Math.round(width * ratio));
    const pixelsHigh = Math.max(1, Math.round(height * ratio));
    // Setting either dimension clears the canvas, even if unchanged.
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
    if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
    slot.dirty = true;
    if (width === size.width && height === size.height) return;
    slot.size = { width, height };
    slot.scene.resize?.(slot.size);
  }

  private wake(): void {
    if (this.frame || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    this.frame = 0;
    // A fresh rAF timestamp can precede the performance.now() in wake().
    const elapsed = Math.max(0, (now - this.last) / 1000);
    this.last = now;
    // Once simulation time is clamped, predicting a contact on the audio
    // clock can lead the actual picture by hundreds of milliseconds. Queue
    // hits until the copy completes, then recover after three healthy frames.
    this.stalled = elapsed > MAX_STEP ? 3 : Math.max(0, this.stalled - 1);
    let busy = false;
    for (const slot of this.slots.values()) {
      if (!slot.visible || !slot.size.width) continue;
      this.trySlot(slot, () => {
        const progress = slot.scene.update(Math.min(elapsed, MAX_STEP), calm.value);
        const quality = progress === 'move' ? slot.budget.sample(elapsed) : undefined;
        if (quality !== slot.quality) {
          slot.quality = quality;
          // The layout has not changed; measuring it here would force a reflow.
          this.fit(slot, slot.size.width, slot.size.height);
        }
        if (progress === 'move') slot.dirty = true;
        if (slot.dirty && progress !== 'work') {
          if (slot.refined) this.fit(slot, slot.size.width, slot.size.height);
          this.paint(slot, progress === 'rest');
        }
        for (const play of slot.contacts) play();
        slot.contacts.length = 0;
        busy ||= progress !== 'rest' || slot.dirty;
      });
    }
    if (!busy || document.hidden) return;
    if (!this.frame) this.frame = requestAnimationFrame(this.tick);
  };

  private cancelStill(slot: Slot): void {
    slot.still?.cancel();
    slot.still = undefined;
  }

  private paint(slot: Slot, settled: boolean): void {
    const { canvas, context, scene, size } = slot;
    const { width, height } = canvas;
    const { shot, draws } = scene.shoot(size);
    this.renderer.render(shot, draws, width, height, slot.quality === undefined);
    this.renderer.present(context, width, height);
    slot.dirty = false;
    if (slot.blank !== undefined && scene.solid?.()) {
      if (this.painted(canvas)) slot.blank = undefined;
      else if (++slot.blank >= BLANK_FRAMES) throw new Error('The browser draws an empty scene');
      else slot.dirty = true;
    }
    if (!settled || !this.renderer.lightweight || slot.blank !== undefined || !slot.visible ||
        typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined' || typeof createImageBitmap === 'undefined') return;
    const target = stillSize(size.width, size.height, devicePixelRatio);
    if (target.width <= width || target.height <= height) return;
    this.cancelStill(slot);
    const job = new StillJob(this.renderer, { shot, draws }, target.width, target.height, image => {
      if (slot.still !== job || this.slots.get(canvas) !== slot || document.hidden ||
          !slot.visible || slot.dirty || slot.quality !== undefined || this.renderer.lost) return;
      canvas.width = image.width;
      canvas.height = image.height;
      slot.refined = true;
      context.drawImage(image, 0, 0);
    });
    slot.still = job;
  }

  /** Some browsers accept every WebGL call and still hand back an empty picture. */
  private painted(canvas: HTMLCanvasElement): boolean {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 48;
    const context = probe.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(canvas, 0, 0, 48, 48);
    const { data } = context.getImageData(0, 0, 48, 48);
    for (let i = 3; i < data.length; i += 4) if (data[i]! > 8) return true;
    return false;
  }
}

let opening: Promise<Studio | null> | undefined;

export function openStudio(onLost: () => void): Promise<Studio | null> {
  opening ??= (async () => {
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || !('DecompressionStream' in window)) return null;
    try {
      const studio = new Studio(onLost);
      if (studio.renderer.lightweight) await studio.renderer.compile();
      else await Promise.all([studio.renderer.compile(), studio.pack('gifts')]);
      return studio;
    } catch {
      return null;
    }
  })();
  return opening;
}
