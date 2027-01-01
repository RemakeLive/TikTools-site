<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { IconMonitor, IconCode } from '@remakelive/ui/icons';
import { mountWaves } from '../../../../design/waves.ts';
import { landingPath } from '../../../../landing/src/links.ts';
import { useData, withBase } from '@remakelive/vizepress';
import { docCopy, docLocales, documentLocale } from '../../../locales.ts';
import { experienceCopy } from '../../../experience/copy.ts';
import type { Topic } from '../../../experience/types.ts';
import { userGuidePath } from '../../../experience/landing/guides.ts';
import IconLink from './icons/IconLink.vue';
import IconFlow from './icons/IconFlow.vue';
import IconPlay from './icons/IconPlay.vue';
import IconPause from './icons/IconPause.vue';
import IconCoins from './icons/IconCoins.vue';

defineProps<{ selector?: boolean }>();

const { lang } = useData();
const locale = computed(() => documentLocale(lang.value));
const waveCanvas = ref<HTMLCanvasElement>();
const paused = ref(false);
const motionTitle = computed(() => paused.value ? docCopy[locale.value].resumeMotion : docCopy[locale.value].pauseMotion);
let waves: ReturnType<typeof mountWaves>;
onMounted(() => {
  if (waveCanvas.value) waves = mountWaves(waveCanvas.value);
});
onUnmounted(() => waves?.dispose());
function toggleMotion() {
  paused.value = !paused.value;
  waves?.pause(paused.value);
}
// The interactive demo showcase lives on the landing page now; the docs
// home links there instead of embedding it.
const demoHref = computed(() => withBase(`/${landingPath(locale.value)}#demo`));
const copy = computed(() => experienceCopy[locale.value]);
const topics: Topic[] = ['connection', 'automation', 'points'];
const icons = { connection: IconLink, automation: IconFlow, points: IconCoins };
// Guide page for a topic; the mapping lives in docs/experience/landing/guides.ts.
const guideHref = (key: Topic) => withBase(`/${locale.value}/user/${userGuidePath[key]}`);

// Use the same VizePress local search dialog and keyboard shortcuts as articles.
function openSearch() {
  document.querySelector<HTMLButtonElement>('#local-search button')?.click();
}
</script>

<template>
  <main class="docs-home" :class="{ 'docs-home--selector': selector }">
    <header class="docs-home__intro">
      <canvas ref="waveCanvas" class="directory-waves" aria-hidden="true"></canvas>
      <div class="docs-inner">
        <slot name="intro" />
        <button class="directory-search" type="button" @click="openSearch">
          <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6"/></svg>
          {{ docCopy[locale].searchLabel }}
          <kbd>/</kbd>
        </button>
      </div>
      <button type="button" class="directory-motion" :aria-label="motionTitle" :title="motionTitle" @click="toggleMotion">
        <IconPlay v-if="paused" aria-hidden="true" /><IconPause v-else aria-hidden="true" />
      </button>
    </header>
    <div class="docs-inner directory-body">

      <div v-if="selector" class="docs-home__languages">
        <a v-for="code in docLocales" :key="code" :lang="code" :href="withBase(`/${code}/`)">
          {{ docCopy[code].label }}
        </a>
      </div>
      <div class="guide-layout">
        <aside v-if="$slots.start" class="docs-home__start">
          <slot name="start" />
          <div class="docs-home__actions"><IconPlay aria-hidden="true" /><slot name="actions" :demo-href="demoHref" /></div>
        </aside>

        <section class="docs-home__directory">
          <div class="docs-home__section-heading"><slot name="directory" /></div>
          <div class="docs-home__paths">
            <section class="docs-home__path">
              <span class="path-icon" aria-hidden="true"><IconMonitor /></span>
              <div><slot name="user" /></div>
            </section>
            <section class="docs-home__path">
              <span class="path-icon" aria-hidden="true"><IconCode /></span>
              <div><slot name="developer" /></div>
            </section>
          </div>
        </section>

      </div>
      <section v-if="!selector" class="docs-home__next">
        <h2>{{ copy.topicsTitle }}</h2>
        <div class="docs-home__topic-grid">
          <a v-for="topic in topics" :key="topic" class="docs-topic" :href="guideHref(topic)">
            <component :is="icons[topic]" aria-hidden="true" />
            <h3>{{ copy.topics[topic].title }}</h3>
            <p>{{ copy.topics[topic].description }}</p>
          </a>
        </div>
      </section>
      <section class="docs-home__resources"><slot name="resources" /></section>
      <footer class="docs-home__footer"><slot name="footer" /></footer>
    </div>
  </main>
</template>
