<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue';
import { useData } from '@remakelive/vizepress';
import { documentLocale } from '../../../locales.ts';

const messages = {
  en: ['Copy JSON', 'Schema unavailable. Reload the page to retry.'],
  es: ['Copiar JSON', 'Esquema no disponible. Recarga la página para volver a intentarlo.'],
  pt: ['Copiar JSON', 'Esquema indisponível. Recarregue a página para tentar novamente.'],
  fr: ['Copier le JSON', 'Schéma indisponible. Rechargez la page pour réessayer.'],
  ja: ['JSON をコピー', 'スキーマを取得できません。ページを再読み込みしてください。'],
  zh: ['复制 JSON', '无法加载架构，请重新加载页面再试。'],
} as const;
const { lang } = useData();
const labels = computed(() => messages[documentLocale(lang.value || 'en')]);

type SchemaPair = { params: unknown; result: unknown };
const families = import.meta.glob<Record<string, SchemaPair>>('../../../.generated/rpc/*.json', { import: 'default' });
const props = defineProps<{ method: string; params: string; result: string }>();
const schema = shallowRef<SchemaPair>();
const loading = ref(false);
const failed = ref(false);
const sections = ['params', 'result'] as const;

async function reveal(event: Event) {
  if (!(event.target instanceof HTMLDetailsElement) || !event.target.open || loading.value || schema.value) return;
  loading.value = true;
  failed.value = false;
  try {
    const load = families[`../../../.generated/rpc/${props.method.split('.')[0]}.json`];
    const pair = load && (await load())[props.method];
    if (!pair) throw new Error('Missing schema');
    schema.value = pair;
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}
</script>
<template>
  <details v-for="section in sections" :key="section" class="details custom-block" @toggle="reveal">
    <summary>{{ props[section] }}</summary>
    <div v-if="schema" class="language-json">
      <button type="button" class="copy" :aria-label="labels[0]" :title="labels[0]"></button>
      <span class="lang">json</span>
      <pre><code>{{ JSON.stringify(schema[section], null, 2) }}</code></pre>
    </div>
    <span v-else-if="failed" role="alert">{{ labels[1] }}</span>
    <progress v-else-if="loading" :aria-label="props[section]" />
  </details>
</template>
