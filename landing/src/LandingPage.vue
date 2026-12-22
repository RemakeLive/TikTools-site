<script setup lang="ts">
import { computed, ref } from 'vue';
import { docCopy, type DocLocale } from '../../docs/locales.ts';
import { siteConfig } from '../../scripts/lib/site-config.ts';
import DocsHome from './components/DocsHome.vue';
import SiteLanguageSwitcher from './components/SiteLanguageSwitcher.vue';
import { landingContent } from './content.ts';

const props = defineProps<{ locale: DocLocale }>();
const base = siteConfig().base;
const content = computed(() => landingContent[props.locale] ?? landingContent.en!);
const html = (value: string | undefined): string => (value ?? '').replaceAll('{{base}}', base);
const docsHref = (path: string): string => `${base}${props.locale}/${path}`;
const dark = ref(document.documentElement.classList.contains('dark'));

function toggleTheme(): void {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('dark', dark.value);
  try {
    localStorage.setItem('tiktools-theme', dark.value ? 'dark' : 'light');
  } catch { /* private mode: theme applies for this visit only */ }
}
</script>

<template>
  <div>
    <header class="landing-header">
      <a class="landing-header__brand" :href="base">TikTools</a>
      <nav class="landing-header__nav" :aria-label="docCopy[props.locale].navigation">
        <a :href="docsHref('user/')">{{ docCopy[props.locale].user }}</a>
        <a :href="docsHref('developer/')">{{ docCopy[props.locale].developer }}</a>
        <a :href="`${base}demo/`">{{ docCopy[props.locale].demo }}</a>
        <a href="https://github.com/RemakeLive/TikTools-app" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
      <div class="landing-header__tools">
        <SiteLanguageSwitcher :locale="props.locale" />
        <button
          type="button"
          class="landing-theme-toggle"
          :aria-label="dark ? docCopy[props.locale].lightTitle : docCopy[props.locale].darkTitle"
          :title="dark ? docCopy[props.locale].lightTitle : docCopy[props.locale].darkTitle"
          @click="toggleTheme"
        >
          <span aria-hidden="true">{{ dark ? '☀' : '☾' }}</span>
        </button>
      </div>
    </header>
    <DocsHome :locale="props.locale">
      <template #eyebrow><div v-html="html(content.eyebrow)" /></template>
      <template #intro><div v-html="html(content.intro)" /></template>
      <template #actions="{ demoHref }">
        <p>
          <a :href="demoHref" target="_self">{{ content.actions.try }}</a>
          <a :href="content.actions.downloadUrl" target="_blank" rel="noreferrer">{{ content.actions.download }}</a>
        </p>
      </template>
      <template v-if="content.start" #start><div v-html="html(content.start)" /></template>
      <template #directory><div v-html="html(content.directory)" /></template>
      <template #user><div v-html="html(content.user)" /></template>
      <template #developer><div v-html="html(content.developer)" /></template>
      <template #resources><div v-html="html(content.resources)" /></template>
      <template #footer><div v-html="html(content.footer)" /></template>
    </DocsHome>
  </div>
</template>
