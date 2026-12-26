import { watch } from 'vue';
import { FrameBudget, pixelRatio } from './engine/resolution.ts';
import type { ModelPack } from './engine/models.ts';
import { loadPack } from './model-loader.ts';
import { calm, dark } from './motion.ts';
import type { Visible } from './engine/visible.ts';
import type { Scene, Size } from './engine/scene.ts';
import { openBackend, openTarget, type Backend, type Target } from './engine/backend.ts';
import giftsUrl from './models/gifts.bin?url';
import machineUrl from './models/machine.bin?url';
import shelfUrl from './models/shelf.bin?url';

const packUrls = { gifts: giftsUrl, machine: machineUrl, shelf: shelfUrl };
export type PackName = keyof typeof packUrls;
type ProbeFallback = 'inconclusive' | 'rejected' | 'deadline' | 'staleLimit';

interface Slot {
  canvas: HTMLCanvasElement;
  context: Target | null;
  scene: Scene;
  size: Size;
  quality?: number;
  width: number;
  height: number;
  pending: boolean;
  cancel?: void | (() => void);
  generation: number;
  epoch: number;
  last: number;
  stalled: number;
  active: boolean;
  budget: FrameBudget;
  contacts: Array<() => void>;
  visible: boolean;
  dirty: boolean;
  /** Painted frames that came out empty; undefined once one shows something. */
  blank: number | undefined;
  checking?: 'pending' | ProbeFallback;
  rowDeadline?: number;
  onFailure: () => void;
}

export interface Stage {
  wake(): void;
  readonly predicting: boolean;
  contact(play: () => void): void;
  dispose(): void;
}

const BLANK_FRAMES = 6;
const ROW_TIMEOUT_MS = 3000;
const MAX_STEP = .05;

type Packs = Map<PackName, Promise<ModelPack>>;
const sharedPacks: Packs = new Map();

function supported(): boolean {
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  return !saving && 'DecompressionStream' in window;
}

function requestPack(cache: Packs, name: PackName): Promise<ModelPack> {
  let pack = cache.get(name);
  if (!pack) cache.set(name, pack = loadPack(packUrls[name]));
  return pack;
}

// A visible opt-in story needs both models even on the lightweight tier.
// Let its decode workers run while the renderer and fonts are starting.
export function prefetchStory(names: PackName[]): boolean {
  if (!supported()) return false;
  for (const name of names) void requestPack(sharedPacks, name).catch(() => {});
  return true;
}

export class Studio {
  /** First synchronous checks after an async probe, counted once per slot. */
  readonly probeFallbacks: Record<ProbeFallback, number> = { inconclusive: 0, rejected: 0, deadline: 0, staleLimit: 0 };
  private readonly slots = new Map<Element, Slot>();
  private frame = 0;
  private readonly views = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const slot = this.slots.get(target);
      if (!slot || slot.visible === isIntersecting) continue;
      slot.visible = isIntersecting;
      slot.generation++;
      slot.epoch++;
      slot.last = 0;
      slot.contacts.length = 0;
      this.trySlot(slot, () => {
        if (isIntersecting) {
          this.fit(slot);
          slot.scene.enter?.();
        } else {
          this.cancelFrame(slot);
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

  constructor(readonly renderer: Backend | Pick<Visible, keyof Visible>, private readonly packs: Packs = new Map()) {
    watch(calm, () => this.repaint(true));
    watch(dark, () => this.repaint());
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
        cancelAnimationFrame(this.frame);
        this.frame = 0;
        for (const slot of this.slots.values()) {
          slot.generation++;
          slot.epoch++;
          this.cancelFrame(slot);
          slot.contacts.length = 0;
          slot.last = 0;
        }
      } else {
        this.repaint();
      }
    });
  }

  pack(name: PackName): Promise<ModelPack> {
    return requestPack(this.packs, name);
  }

  mount(canvas: HTMLCanvasElement, scene: Scene, onFailure: () => void): Stage {
    let context: Target | null = null;
    if ('mount' in this.renderer) this.renderer.mount(canvas);
    else context = openTarget(canvas, this.renderer.bitmap);
    const slot: Slot = {
      canvas, context, scene, size: { width: 0, height: 0 },
      width: 1, height: 1, pending: false, generation: 0, epoch: 0, last: 0, stalled: 0, active: false,
      budget: new FrameBudget(), contacts: [], visible: false, dirty: true, blank: 0, onFailure,
    };
    this.slots.set(canvas, slot);
    try { this.fit(slot); }
    catch (error) { this.unmount(slot); throw error; }
    this.sizes.observe(canvas);
    // Capture scene.enter() and the first shot only after the warmed programs
    // can render. A scroll during linking may already have moved the camera.
    if ('whenReady' in this.renderer && this.renderer.whenReady) {
      this.renderer.whenReady(canvas, () => {
        if (this.slots.get(canvas) === slot) this.views.observe(canvas);
      });
    } else this.views.observe(canvas);
    const studio = this;
    return {
      get predicting() { return !studio.renderer.threaded && slot.stalled === 0; },
      contact: play => {
        if (this.renderer.threaded || slot.stalled) slot.contacts.push(play);
        else play();
      },
      wake: () => {
        if (this.slots.get(canvas) !== slot) return;
        slot.dirty = true;
        if (slot.visible) this.wake();
      },
      dispose: () => this.unmount(slot),
    };
  }

  private cancelFrame(slot: Slot): void {
    if (!slot.cancel) return;
    slot.cancel();
    slot.cancel = undefined;
    slot.pending = false;
  }

  private unmount(slot: Slot): void {
    if (this.slots.get(slot.canvas) !== slot) return;
    slot.generation++;
    slot.contacts.length = 0;
    this.cancelFrame(slot);
    this.slots.delete(slot.canvas);
    if ('unmount' in this.renderer) this.renderer.unmount(slot.canvas);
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

  repaint(cancel = false): void {
    for (const slot of this.slots.values()) {
      slot.dirty = true;
      slot.generation++;
      if (cancel) {
        slot.epoch++;
        slot.contacts.length = 0;
      }
    }
    this.wake();
  }

  private fit(slot: Slot, width = slot.canvas.clientWidth, height = slot.canvas.clientHeight): void {
    const { size } = slot;
    const ratio = pixelRatio(width, height, devicePixelRatio, this.renderer.lightweight, slot.quality);
    const pixelsWide = Math.max(1, Math.round(width * ratio));
    const pixelsHigh = Math.max(1, Math.round(height * ratio));
    // Keep the last picture visible until the replacement has actually arrived.
    if (slot.width !== pixelsWide || slot.height !== pixelsHigh) slot.generation++;
    slot.width = pixelsWide;
    slot.height = pixelsHigh;
    slot.dirty = true;
    if (width === size.width && height === size.height) return;
    slot.size = { width, height };
    slot.scene.resize?.(slot.size);
  }

  private wake(): void {
    if (this.frame || document.hidden) return;
    this.frame = requestAnimationFrame(this.tick);
  }

  private readonly tick = (now: number): void => {
    this.frame = 0;
    for (const slot of this.slots.values()) {
      // Backpressure is local to one scene. An input can dirty a pending slot,
      // but its simulation cannot race past an impact before we show that frame.
      if (!slot.visible || slot.pending || !slot.size.width || !(slot.active || slot.dirty)) continue;
      this.advance(slot, now);
    }
  };

  private advance(slot: Slot, now: number): void {
    this.trySlot(slot, () => {
      const elapsed = slot.last ? Math.max(0, (now - slot.last) / 1000) : 0;
      slot.last = now;
      slot.stalled = elapsed > MAX_STEP ? 3 : Math.max(0, slot.stalled - 1);
      const progress = slot.scene.update(Math.min(elapsed, MAX_STEP), calm.value, Math.min(elapsed, .25));
      slot.active = progress !== 'rest';
      if (!slot.active) slot.last = 0;
      const quality = progress === 'move' ? slot.budget.sample(elapsed) : undefined;
      if (quality !== slot.quality) {
        slot.quality = quality;
        this.fit(slot, slot.size.width, slot.size.height);
      }
      if (progress === 'move') slot.dirty = true;
      if (slot.dirty && progress !== 'work') this.paint(slot);
      if (!slot.pending && (slot.active || slot.dirty)) this.wake();
    });
  }

  private paint(slot: Slot): void {
    const { canvas, context, scene, size, width, height, generation, epoch } = slot;
    const { shot, draws } = scene.shoot(size);
    const contacts = slot.contacts.splice(0);
    slot.dirty = false;
    slot.pending = true;
    const present = (paint: () => void) => {
      slot.pending = false;
      slot.cancel = undefined;
      if (this.slots.get(canvas) !== slot || !slot.visible || document.hidden) return;
      this.trySlot(slot, () => {
        if (generation === slot.generation) {
          if (context) {
            if (canvas.width !== width) canvas.width = width;
            if (canvas.height !== height) canvas.height = height;
          }
          paint();
          if (slot.blank !== undefined && slot.checking !== 'pending' && scene.solid?.()) this.checkFrame(slot);
          for (const play of contacts) play();
        } else {
          slot.dirty = true;
          // Resize and theme invalidation may race a hit. Present the same
          // simulation pose with its contacts before advancing it again.
          if (epoch === slot.epoch && contacts.length && slot.size.width && slot.size.height) {
            slot.contacts.unshift(...contacts);
            this.paint(slot);
            return;
          }
        }
        if (!slot.active && !slot.dirty) return;
        const now = performance.now();
        // A long worker turn already missed the next refresh. Start the next
        // frame now instead of paying another rAF wait on every round trip.
        if (this.renderer.threaded && slot.last && now - slot.last >= 17 &&
            slot.size.width && slot.size.height) this.advance(slot, now);
        else this.wake();
      });
    };
    const resting = slot.quality === undefined;
    if ('mount' in this.renderer) this.renderer.submit(canvas, shot, draws, width, height, resting, present);
    else slot.cancel = this.renderer.submit(shot, draws, width, height, resting, paint => present(() => paint(context!)));
  }

  private checkFrame(slot: Slot): void {
    if (slot.blank === undefined || slot.checking === 'pending') return;
    const { canvas, generation } = slot;
    // A rearmed slot may have stayed hidden past the original deadline.
    if (!slot.checking && slot.rowDeadline !== undefined && performance.now() >= slot.rowDeadline) slot.checking = 'deadline';
    if (!slot.checking && 'checkRow' in this.renderer && this.renderer.checkRow) {
      const retry = slot.rowDeadline !== undefined;
      const end = slot.rowDeadline ??= performance.now() + ROW_TIMEOUT_MS;
      const mounted = () => this.slots.get(canvas) === slot;
      slot.checking = 'pending';
      const checked = (valid: boolean, failure: ProbeFallback = 'inconclusive') => {
        if (!mounted()) return;
        if (valid && slot.generation === generation) {
          slot.blank = undefined;
          slot.checking = undefined;
          return;
        }
        // A positive from an older size or visibility generation proves
        // nothing about the new image. Sample one fresh paint before falling
        // back. Neither attempt may read a cleared default framebuffer.
        if (performance.now() >= end) slot.checking = 'deadline';
        else if (!valid) slot.checking = failure;
        else slot.checking = retry ? 'staleLimit' : undefined;
        slot.dirty = true;
        if (slot.visible) this.wake();
      };
      void this.renderer.checkRow(canvas, end, mounted).then(checked, () => checked(false, 'rejected'));
      return;
    }
    if (slot.checking && slot.blank === 0) this.probeFallbacks[slot.checking]++;
    if (this.painted(canvas)) slot.blank = undefined;
    else if (++slot.blank >= BLANK_FRAMES) throw new Error('The browser draws an empty scene');
    else slot.dirty = true;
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
    if (!supported()) return null;
    try {
      const query = new URLSearchParams(location.search);
      const mode = query.get('engine');
      const detailed = matchMedia('(min-width: 760px)').matches;
      // A failed experiment must not consume a landing canvas before fallback.
      let trial: Pick<Visible, keyof Visible> | null = null;
      if (mode === 'visible') trial = new (await import('./engine/visible.ts')).Visible(detailed, onLost);
      else if (mode === 'swift' || mode === 'geometry' || mode === 'lean' || mode === 'projected' || mode === 'webgpu') {
        try {
          trial = await (await import('./engine/trial.ts')).openTrial(mode, detailed, onLost, query.get('prepass') !== 'off');
        } catch { /* Missing experimental chunk. Use the shared WebGL backend. */ }
      }
      const backend = trial ?? await openBackend(detailed, onLost, mode === 'bitmap' ? 'bitmap' : mode === 'worker');
      const studio = new Studio(backend, sharedPacks);
      // The story is already decoding both packs. Avoid a second GL probe.
      if (mode !== 'bitmap' && !('warm' in backend && backend.warm) && !backend.lightweight) {
        try { await studio.pack('gifts'); }
        catch (error) { backend.dispose(); throw error; }
      }
      return studio;
    } catch {
      return null;
    }
  })();
  return opening;
}
