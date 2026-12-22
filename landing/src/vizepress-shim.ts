/**
 * Minimal stand-in for the two @remakelive/vizepress APIs DemoFrame uses,
 * so the landing can reuse the docs DemoFrame without the docs framework:
 * page language (fixed per entry HTML) and dark mode (the `.dark` class
 * the landing inline script toggles on <html>).
 */
import { computed, onUnmounted, ref } from 'vue';

export function useData() {
  const locale = window.__TIKTOOLS_LOCALE__ ?? 'en';
  const isDark = ref(document.documentElement.classList.contains('dark'));
  const observer = new MutationObserver(() => {
    isDark.value = document.documentElement.classList.contains('dark');
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  onUnmounted(() => observer.disconnect());
  return { lang: computed(() => locale), isDark };
}

export function withBase(path: string): string {
  return `${import.meta.env.BASE_URL.replace(/landing\/$/, '')}${path.replace(/^\//, '')}`;
}
