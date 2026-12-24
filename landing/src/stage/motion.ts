import { computed, ref } from 'vue';

const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = ref(reducedQuery.matches);
reducedQuery.addEventListener('change', () => { reduced.value = reducedQuery.matches; });

const dark = ref(document.documentElement.classList.contains('dark'));
new MutationObserver(() => { dark.value = document.documentElement.classList.contains('dark'); })
  .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

export const paused = ref(false);
export const calm = computed(() => paused.value || reduced.value);
export { dark, reduced };
