<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from '@remakelive/vizepress';
import { documentLocale } from '../../../locales.ts';

/** Link from the docs chrome to the standalone landing page (same domain, /landing/). */
const { lang } = useData();
const locale = computed(() => documentLocale(lang.value));
const href = computed(() => withBase(`/landing/${locale.value === 'en' ? '' : `${locale.value}/`}`));
</script>

<template>
  <a class="site-landing-link" :href="href">Landing</a>
</template>
