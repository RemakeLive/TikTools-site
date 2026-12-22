<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from '@remakelive/vizepress';
import { docCopy, documentLocale } from '../../../locales.ts';

/** Link from the docs chrome to the standalone landing page (same domain, /landing/). */
const { lang } = useData();
const locale = computed(() => documentLocale(lang.value));
const href = computed(() => withBase(locale.value === 'en' ? '/' : `/landing/${locale.value}/`));
</script>

<template>
  <a class="site-landing-link" target="_self" :href="href">{{ docCopy[locale].product }}</a>
</template>
