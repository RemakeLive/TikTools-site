<script setup lang="ts">
import { IconChevronDown, IconGlobe } from '@remakelive/ui/icons';
import { computed } from 'vue';
import { useData, withBase } from '@remakelive/vizepress';
import { docCopy, docLocales, documentLocale, type DocLocale } from '../../../locales.ts';

/** The one language control for the whole site, including the unlocalized root. */
withDefaults(defineProps<{ placement?: 'bar' | 'screen' }>(), { placement: 'bar' });

const { lang, page } = useData();
const locale = computed(() => documentLocale(lang.value || 'en'));
const label = computed(() => docCopy[locale.value].language);
const options = computed(() => docLocales.map((code) => ({ value: code, label: docCopy[code].label })));

function hrefFor(target: DocLocale): string {
  const tail = page.value.relativePath.replace(/^[^/]+\//, '');
  const path = tail === 'index.md' ? `/${target}/` : `/${target}/${tail.replace(/\.md$/, '.html')}`;
  const hash = typeof window === 'undefined' ? '' : window.location.hash;
  return withBase(path) + hash;
}

function change(target: string): void {
  location.assign(hrefFor(target as DocLocale));
}
</script>

<template>
  <div class="language-control" :class="`language-control--${placement}`">
    <IconGlobe aria-hidden="true" />
    <select
      class="site-language"
      :value="locale"
      :aria-label="label"
      @change="change(($event.target as HTMLSelectElement).value)"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <IconChevronDown aria-hidden="true" />
  </div>
</template>

<style scoped>
.language-control { position: relative; display: flex; align-items: center; color: var(--vp-c-text-1); }
.language-control svg { position: absolute; pointer-events: none; }
.language-control svg:first-child { left: 12px; width: 16px; height: 16px; }
.language-control svg:last-child { right: 10px; width: 14px; height: 14px; }
.site-language {
  appearance: none;
  padding: 0 30px 0 36px;
  height: 38px;
  font-size: 14px;
  font-weight: 500;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  background: var(--vp-c-bg);
  cursor: pointer;
}
.site-language:hover { border-color: var(--vp-c-text-3); }
.language-control--bar { margin-inline: 16px 12px; }
.language-control--screen .site-language { width: 100%; height: 44px; }
@media (width < 48rem) {
  .language-control--bar { display: none; }
}
</style>
