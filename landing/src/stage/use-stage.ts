import { computed, ref, watch, type Ref } from 'vue';
import type { ModelPack } from './engine/models.ts';
import type { Scene } from './engine/scene.ts';
import type { PackName, Stage, Studio } from './studio.ts';

export interface Opening {
  studio: Studio;
  packs: ModelPack[];
  canvas: HTMLCanvasElement;
  signal: AbortSignal;
  mount(scene: Scene): Stage;
}

const OPENING_WAIT = 15_000;
const unavailable = ref(false);
const lightweight = ref(false);
let nearStory: { canvas: HTMLCanvasElement; signal: AbortSignal; failed: () => void } | undefined;

export function useStage(
  canvas: Readonly<Ref<HTMLCanvasElement | null>>, names: PackName[], open: (opening: Opening) => void | Promise<void>, margin = '100% 0%',
) {
  const missing = ref(false);
  const isStory = names.includes('machine');
  const flat = computed(() => unavailable.value || missing.value || (lightweight.value && !isStory));

  async function start(element: HTMLCanvasElement, signal: AbortSignal): Promise<void> {
    // The story canvas only exists with motion enabled. The hero may resume
    // from the shared import first, so register a near story before waiting.
    const mode = isStory && new URLSearchParams(location.search).get('engine');
    const visible = mode === 'lean' || mode === 'swift';
    const warm = visible || mode === 'bitmap';
    if (visible) {
      nearStory = { canvas: element, signal, failed: () => { missing.value = true; } };
      signal.addEventListener('abort', () => {
        if (nearStory?.signal === signal) nearStory = undefined;
      }, { once: true });
    }
    const fonts = document.fonts.ready;
    const { openStudio, prefetchStory } = await import('./studio.ts');
    if (!warm) await fonts;
    if (signal.aborted) return;
    if (warm && prefetchStory(names)) {
      // open() awaits the same modules before generating text. Handle an
      // abandoned visit without creating unhandled import rejections.
      void Promise.all([import('./machine.ts'), import('./pictures.ts')]).catch(() => {});
    }
    const studio = await openStudio(() => { unavailable.value = true; });
    if (signal.aborted) return;
    if (!studio) {
      unavailable.value = true;
      return;
    }
    const target = nearStory;
    nearStory = undefined;
    if (target && 'warm' in studio.renderer) {
      try { studio.renderer.warm?.(target.canvas, target.signal); }
      catch { target.failed(); }
    }
    if (flat.value || signal.aborted) return;
    try {
      // Reserve the software rendering budget for the scroll-driven story.
      lightweight.value = studio.renderer.lightweight;
    } catch {
      // No usable renderer policy could be established.
      studio.renderer.dispose();
      unavailable.value = true;
      return;
    }
    if (flat.value || signal.aborted) return;
    // Compilation, model decoding and the scene imports can overlap. Labels
    // and layout still use the final fonts. ESM shares the imports with open().
    const [packs] = await Promise.all([
      Promise.all(names.map((name) => studio.pack(name))).catch(() => null),
      fonts,
    ]);
    if (signal.aborted) return;
    if (!packs) {
      missing.value = true;
      return;
    }
    await open({
      studio, packs, signal, canvas: element,
      mount: (scene) => {
        const stage = studio.mount(element, scene, () => { missing.value = true; });
        signal.addEventListener('abort', () => stage.dispose());
        return stage;
      },
    });
  }

  watch(canvas, (element, _, onCleanup) => {
    if (!element || flat.value) return;
    const visit = new AbortController();
    const near = new IntersectionObserver((entries) => {
      if (visit.signal.aborted || !entries.some(({ isIntersecting }) => isIntersecting)) return;
      near.disconnect();
      // A step that never settles must not leave an empty stage behind.
      const deadline = setTimeout(() => { missing.value = true; }, OPENING_WAIT);
      visit.signal.addEventListener('abort', () => clearTimeout(deadline), { once: true });
      void start(element, visit.signal).finally(() => clearTimeout(deadline)).catch(() => {
        if (!visit.signal.aborted) {
          missing.value = true;
          visit.abort();
        }
      });
    }, { rootMargin: margin });
    near.observe(element);
    onCleanup(() => {
      near.disconnect();
      visit.abort();
    });
  }, { flush: 'post', immediate: true });

  return { flat };
}
