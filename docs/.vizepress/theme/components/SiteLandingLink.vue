<script setup lang="ts">
import { IconArrowUpRight } from '@remakelive/ui/icons';
import { landingPath } from '../../../../landing/src/links.ts';
import { computed } from 'vue';
import { useData, withBase } from '@remakelive/vizepress';
import { docCopy, documentLocale } from '../../../locales.ts';

/** Link from the docs chrome to the standalone landing page (same domain, /landing/). */
const { lang } = useData();
const locale = computed(() => documentLocale(lang.value));
const href = computed(() => withBase(`/${landingPath(locale.value)}`));
</script>

<template>
  <a class="site-landing-link" target="_self" :href="href">
    {{ docCopy[locale].product }} <IconArrowUpRight aria-hidden="true" />
  </a>
</template>
