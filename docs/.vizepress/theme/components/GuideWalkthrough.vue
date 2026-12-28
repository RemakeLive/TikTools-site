<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useData } from '@remakelive/vizepress';
import { TutorialScene } from '@remakelive/ui';
import '@remakelive/ui/tutorials.css';
import { documentLocale } from '../../../locales.ts';
import { messageCatalogs, tourCatalogs, tourRegistry, tourScenes, type CatalogTree } from '../demo/catalog.ts';
import IconChevronRight from './icons/IconChevronRight.vue';
import IconRefresh from './icons/IconRefresh.vue';

const props = defineProps<{ ids: string; locale?: string }>();
const { lang } = useData();
// The server renders the example before VizePress loads the article module.
const ready = ref(false);
onMounted(() => { ready.value = true; });
const locale = computed(() => documentLocale(props.locale ?? lang.value));
const ids = computed(() => props.ids.trim().split(/\s+/));
const selected = ref(0);
const index = ref(0);
const guide = computed(() => ids.value[selected.value] ?? '');
watch(() => props.ids, () => { selected.value = 0; });
watch(guide, () => { index.value = 0; }, { flush: 'sync' });

function label(root: CatalogTree | undefined, ...path: string[]): string {
  let node: string | CatalogTree | undefined = root;
  for (const key of path) {
    if (!node || typeof node === 'string') return '';
    node = node[key];
  }
  return typeof node === 'string' ? node : '';
}
const copy = computed(() => tourCatalogs[locale.value]);
const catalog = (key: string) => label(messageCatalogs[locale.value], 'guides', 'catalog', key);
const title = (id: string) => label(copy.value, 'card', id, 'title');
const steps = computed(() => (tourRegistry[guide.value]?.steps ?? []).map(({ id }) => ({
  id,
  name: label(copy.value, guide.value, id, 'title'),
  instruction: label(copy.value, guide.value, id, 'description'),
  rows: tourScenes[locale.value]?.[guide.value]?.[id] ?? [],
})));
const current = computed(() => steps.value[index.value]);
const last = computed(() => index.value === steps.value.length - 1);
const advanceLabel = computed(() => last.value ? catalog('reset') : label(copy.value, 'controls', 'next'));
function advance() {
  index.value = last.value ? 0 : index.value + 1;
}
</script>

<template>
  <fieldset v-if="current" :disabled="!ready" class="doc-guide" :aria-label="title(guide)" :data-guide="guide" :data-step="current.id">
    <div class="doc-guide__bar">
      <select v-if="ids.length > 1" v-model="selected" :aria-label="catalog('title')">
        <option v-for="(id, position) in ids" :key="id" :value="position">{{ title(id) }}</option>
      </select>
      <strong v-else>{{ title(guide) }}</strong>
      <span class="doc-guide__counter">{{ index + 1 }} / {{ steps.length }}</span>
    </div>
    <div class="doc-guide__body">
      <div class="doc-guide__steps" role="group" :aria-label="catalog('stepPreview')">
        <button v-for="(item, position) in steps" :key="item.id" type="button"
          :aria-current="index === position ? 'step' : undefined" :aria-label="(position + 1) + ' ' + item.name" @click="index = position">
          <span>{{ position + 1 }}</span><span>{{ item.name }}</span>
        </button>
      </div>
      <div class="doc-guide__practice">
        <div aria-live="polite" aria-atomic="true" class="doc-guide__instruction">
          <strong>{{ current.name }}</strong>
          <span>{{ current.instruction }}</span>
        </div>
        <TutorialScene :rows="current.rows" :advance-label="advanceLabel" @advance="advance" />
        <div class="doc-guide__controls">
          <button type="button" :disabled="index === 0" @click="index--">
            <IconChevronRight aria-hidden="true" />{{ label(copy, 'controls', 'previous') }}
          </button>
          <button type="button" @click="advance">
            {{ advanceLabel }}<IconRefresh v-if="last" aria-hidden="true" /><IconChevronRight v-else aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
    <slot />
  </fieldset>
</template>

<style>
.doc-guide {
  --color-accent: var(--vp-button-brand-bg, var(--vp-c-brand-1));
  --color-text-accent: var(--vp-c-brand-1);
  --color-bg-panel: var(--vp-c-bg);
  --color-bg-control: var(--vp-c-bg-soft);
  --radius-md: var(--site-radius);
  container-type: inline-size;
  min-width: 0;
  padding: 0;
  margin: 20px 0;
  border: 1px solid var(--site-border);
  border-radius: 10px;
  background: var(--color-bg-panel);
  color: var(--color-text);
  font: 500 14px/1.45 var(--font-family);
  overflow-wrap: anywhere;
}
.doc-guide:disabled { cursor: progress; opacity: .7; }
.doc-guide:disabled :is(button, select) { cursor: progress; }
.doc-guide__bar, .doc-guide__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.doc-guide__bar {
  padding: 10px 14px;
  border-bottom: 1px solid var(--site-border);
  border-radius: 9px 9px 0 0;
  background: var(--site-bg-soft);
}
.doc-guide__bar select {
  appearance: auto;
  min-width: 0;
  padding: 6px 8px;
  color: var(--color-text);
  background: var(--vp-c-bg);
  border: 1px solid var(--site-border);
  border-radius: var(--site-radius);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.doc-guide__counter { flex: none; color: var(--site-muted); font: 12px var(--vp-font-family-mono); }
.doc-guide__body { display: grid; grid-template-columns: minmax(0, 33%) minmax(0, 1fr); }
.doc-guide__steps { border-right: 1px solid var(--site-border); padding: 8px; }
.doc-guide__controls button, .doc-guide__steps button {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: var(--site-radius);
  min-height: 36px;
  color: var(--site-muted);
  cursor: pointer;
  text-align: start;
  font-size: 13px;
  line-height: 1.4;
}
.doc-guide__steps button { width: 100%; }
.doc-guide__steps button span:first-child {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 1px solid var(--site-border);
  border-radius: 50%;
  font: 12px var(--vp-font-family-mono);
}
.doc-guide__steps [aria-current] span:first-child { background: var(--color-accent); border-color: transparent; color: var(--color-text-on-accent); }
.doc-guide__steps [aria-current], .doc-guide__controls button:last-child { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.doc-guide__steps button:hover, .doc-guide__controls button:enabled:hover { background: var(--site-bg-soft); color: var(--color-text); }
.doc-guide__controls button:disabled { opacity: .5; cursor: default; }
.doc-guide__controls button:first-child svg { transform: rotate(180deg); }
.doc-guide__practice { display: grid; grid-template-rows: auto 1fr auto; align-items: center; gap: 12px; padding: 14px; min-width: 0; }
.doc-guide__instruction { display: grid; gap: 4px; }
.doc-guide__instruction span { color: var(--site-muted); }
.doc-guide__instruction strong { display: none; }
.doc-guide :is(button, select):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
@container (max-width: 550px) {
  .doc-guide__body { grid-template-columns: minmax(0, 1fr); }
  .doc-guide__steps { display: flex; flex-wrap: wrap; border-right: 0; padding-bottom: 0; }
  .doc-guide__steps button { width: auto; padding: 6px; }
  .doc-guide__steps button span:last-child { display: none; }
  .doc-guide__instruction strong { display: block; }
  .doc-guide__practice { padding: 10px; }
}
</style>
