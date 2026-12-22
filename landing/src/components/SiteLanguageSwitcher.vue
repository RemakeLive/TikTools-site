<script setup lang="ts">
import { computed } from 'vue';
import { docCopy, docLocales, type DocLocale } from '../../../docs/locales.ts';
import { siteConfig } from '../../../scripts/lib/site-config.ts';

const props = defineProps<{ locale: DocLocale }>();
const base = siteConfig().base;
const label = computed(() => docCopy[props.locale].language);
const options = docLocales.map((value) => ({ value, label: docCopy[value].label }));

function change(value: string): void {
  window.location.href = `${base}${value}/`;
}
</script>

<template>
  <select
    class="site-language landing-language"
    :value="props.locale"
    :aria-label="label"
    @change="change(($event.target as HTMLSelectElement).value)"
  >
    <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
  </select>
</template>
