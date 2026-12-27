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

export function useStage(
  canvas: Readonly<Ref<HTMLCanvasElement | null>>, names: PackName[], open: (opening: Opening) => void | Promise<void>, margin = '100% 0%',
  preload?: () => Promise<unknown>,
) {
  const missing = ref(false);
  const isStory = names.includes('machine');
  const flat = computed(() => unavailable.value || missing.value || (lightweight.value && !isStory));

  async function start(element: HTMLCanvasElement, signal: AbortSignal): Promise<void> {
    const { openStudio } = await import('./studio.ts');
    if (signal.aborted) return;
    const studio = await openStudio(() => { unavailable.value = true; });
    if (!studio) {
      unavailable.value = true;
      return;
    }
    // Reserve the software rendering budget for the scroll-driven story.
    lightweight.value = studio.renderer.lightweight;
    if (flat.value || signal.aborted) return;
    // WebGL setup and model decoding do not need fonts. Wait for them
    // before building labels, and fetch scene code during the model load.
    const [packs] = await Promise.all([
      Promise.all(names.map((name) => studio.pack(name))),
      document.fonts.ready,
      preload?.(),
    ]);
    if (signal.aborted || flat.value) return;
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
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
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
