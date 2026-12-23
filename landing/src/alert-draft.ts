import { computed, reactive, ref } from 'vue';
import type { AlertKind, LandingContent } from './content.ts';

const VIEWER = 'Luna';
const ROSES = 5;

export function createAlertDraft(content: LandingContent) {
  const defaults: Record<AlertKind, string> = { gift: content.sent, follow: content.followMessage, comment: content.comment };
  const kind = ref<AlertKind>('gift');
  const viewer = ref(VIEWER);
  const roses = ref(ROSES);
  const messages = reactive({ ...defaults });
  const name = computed(() => viewer.value.trim() || VIEWER);
  const preview = computed(() => ({
    kind: kind.value, name: name.value, count: roses.value, message: messages[kind.value].trim() || defaults[kind.value],
  }));
  function reset(): void {
    kind.value = 'gift';
    viewer.value = VIEWER;
    roses.value = ROSES;
    Object.assign(messages, defaults);
  }
  return reactive({ kind, viewer, roses, messages, defaults, name, preview, reset });
}

export type AlertDraft = ReturnType<typeof createAlertDraft>;
