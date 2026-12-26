import { computed, ref, watch } from 'vue';

const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const systemReduced = ref(reducedQuery.matches);
// Start with the system preference, but let visitors explicitly opt in for
// this visit. A later OS preference change restores the system default.
const override = ref<boolean | null>(null);
const reduced = computed(() => override.value === null ? systemReduced.value : !override.value);
reducedQuery.addEventListener('change', () => {
  systemReduced.value = reducedQuery.matches;
  override.value = null;
});

const dark = ref(document.documentElement.classList.contains('dark'));
new MutationObserver(() => { dark.value = document.documentElement.classList.contains('dark'); })
  .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

export const paused = reduced;
export const calm = reduced;
export function toggleMotion(): void { override.value = reduced.value; }
watch(reduced, value => { document.documentElement.dataset.landingMotion = value ? 'off' : 'on'; }, { immediate: true, flush: 'sync' });
export { dark, reduced };
