<script setup lang="ts">
import { computed, ref } from 'vue';
import GuideWalkthrough from './GuideWalkthrough.vue';
import { useData } from '@remakelive/vizepress';
import { docCopy, documentLocale } from '../../../locales.ts';
import DemoFrame from './DemoFrame.vue';
import { demoTourScenarios, tourRoutes, type DemoTourId } from '../demo/catalog.ts';

/**
 * Semantic tour embed for articles. The tour catalog owns its scenario and
 * route, so Markdown never duplicates those implementation details.
 */
const props = defineProps<{
  id: DemoTourId;
  locale?: string;
  title: string;
  autoload?: boolean;
  minimal?: boolean;
  scale?: 0.25 | 0.5 | 0.75 | 1;
  viewportHeight?: number;
}>();

const { lang } = useData();
const copy = computed(() => docCopy[documentLocale(lang.value)]);
const open = ref(Boolean(props.autoload || props.minimal));
const scenario = computed(() => demoTourScenarios[props.id]);
const route = computed(() => tourRoutes[props.id]);
</script>

<template>
  <GuideWalkthrough v-if="!props.autoload && !props.minimal" :ids="props.id" :locale="props.locale">
    <button class="tour-demo-toggle" type="button" :aria-expanded="open" @click="open = !open">
      {{ open ? copy.closeDemo : copy.loadDemo }}
    </button>
  </GuideWalkthrough>
  <DemoFrame
    v-if="open"
    :scenario="scenario"
    :route="route"
    :tour="props.id"
    :locale="props.locale"
    :title="props.title"
    :autoload="props.autoload"
    :minimal="props.minimal"
    :scale="props.scale"
    :viewport-height="props.viewportHeight"
  />
</template>

<style>
.tour-demo-toggle {
  display: block;
  width: 100%;
  border-top: 1px solid var(--site-border);
  padding: 10px;
  color: var(--vp-c-brand-1);
  font-weight: 600;
  cursor: pointer;
}
.tour-demo-toggle:hover { text-decoration: underline; }
</style>
