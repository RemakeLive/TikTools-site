<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from '@remakelive/vizepress';
import { documentLocale } from '../../../locales.ts';
import { experienceCopy } from '../../../experience/copy.ts';
import type { Topic } from '../../../experience/types.ts';
import { userGuidePath } from '../../../experience/landing/guides.ts';
import { landingCopy } from '../../../experience/landing/index.ts';
import IconLink from './icons/IconLink.vue';
import IconFlow from './icons/IconFlow.vue';
import IconCoins from './icons/IconCoins.vue';

defineProps<{ selector?: boolean }>();

const { lang } = useData();
// The interactive demo showcase lives on the landing page now; the docs
// home links there instead of embedding it.
const demoHref = `${withBase('/landing/')}#demo`;
const locale = computed(() => documentLocale(lang.value));
const copy = computed(() => experienceCopy[locale.value]);
const landing = computed(() => landingCopy[locale.value]);
const topics: Topic[] = ['connection', 'automation', 'points'];
const icons = { connection: IconLink, automation: IconFlow, points: IconCoins };
// Guide page for a topic; the mapping lives in docs/experience/landing/guides.ts.
const guideHref = (key: Topic) => withBase(`/${locale.value}/user/${userGuidePath[key]}`);
</script>

<template>
  <main class="docs-home" :class="{ 'docs-home--selector': selector }">
    <div class="docs-home__masthead">
      <div class="docs-home__eyebrow site-eyebrow"><slot name="eyebrow" /></div>
    </div>

    <div class="docs-home__hero">
      <div class="docs-home__intro">
        <slot name="intro" />
        <div class="docs-home__actions"><slot name="actions" :demo-href="demoHref" /></div>
      </div>
      <div class="docs-home__availability"><span><i aria-hidden="true" />{{ landing.desktop }}</span><span>{{ landing.localDemo }}</span></div>
    </div>

    <section class="docs-home__next" :aria-label="copy.topicsTitle">
      <div class="docs-home__section-heading"><div><span class="docs-home__section-kicker">{{ landing.featuresEyebrow }}</span><h2>{{ landing.featuresTitle }}</h2></div><p>{{ landing.featuresDescription }}</p></div>
      <div class="docs-home__topic-grid"><a v-for="(topic,index) in topics" :key="topic" class="docs-topic" :href="guideHref(topic)"><div class="docs-topic__icon"><component :is="icons[topic]" aria-hidden="true" /><span>0{{ index + 1 }}</span></div><div><h3>{{ copy.topics[topic].title }}</h3><p>{{ copy.topics[topic].description }}</p><span class="docs-topic__link">{{ copy.readGuide }} <span aria-hidden="true">→</span></span></div></a></div>
      <aside v-if="$slots.start" class="docs-home__start"><slot name="start" /></aside>
    </section>

    <section class="docs-home__directory">
      <div class="docs-home__section-heading"><slot name="directory" /></div>
      <div class="docs-home__paths">
        <section class="docs-home__path site-card">
          <span class="docs-home__path-number" aria-hidden="true">01</span>
          <div><slot name="user" /></div>
        </section>
        <section class="docs-home__path site-card">
          <span class="docs-home__path-number" aria-hidden="true">02</span>
          <div><slot name="developer" /></div>
        </section>
      </div>
    </section>

    <section class="docs-home__resources"><slot name="resources" /></section>
    <footer class="docs-home__footer"><slot name="footer" /></footer>
  </main>
</template>
