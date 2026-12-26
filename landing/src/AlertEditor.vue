<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import IconRefresh from '../../docs/.vizepress/theme/components/icons/IconRefresh.vue';
import type { AlertDraft } from './alert-draft.ts';
import { alertKinds, type AlertKind, type LandingContent } from './content.ts';
import { giftPictures } from './gift-pictures.ts';
import GiftPit from './GiftPit.vue';
import television from './pictures/television.webp';
import * as sound from './stage/sounds.ts';
import StreamAlert from './StreamAlert.vue';

const props = defineProps<{ draft: AlertDraft; content: LandingContent }>();

const pit = useTemplateRef('pit');
const replays = ref(0);
const contents = computed(() => ({
  gift: { kind: 'rose', count: props.draft.roses }, follow: { kind: 'heart', count: 12 }, comment: { kind: 'bubble', count: 9 },
} as const)[props.draft.kind]);

const bounces: Record<AlertKind, string> = { gift: '#ff9cc0', follow: '#ffb48a', comment: '#8fe9f0' };

function choose(kind: AlertKind): void {
  if (kind === props.draft.kind) return;
  props.draft.kind = kind;
  sound.alert(kind);
}

function setRoses(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (Number.isSafeInteger(input.valueAsNumber) && input.valueAsNumber > 0) props.draft.roses = input.valueAsNumber;
  input.value = String(props.draft.roses);
}

function replay(): void {
  sound.effect(sound.replay);
  replays.value++;
  pit.value?.shake();
}
</script>

<template>
  <section id="features" class="editor">
    <div class="editor-copy">
      <h2 id="alert-title">{{ content.previewTitle }}</h2>
      <p>{{ content.previewText }}</p>
    </div>
    <div class="editor-controls">
      <div class="alert-types" role="group" aria-labelledby="alert-title">
        <button v-for="kind in alertKinds" :key="kind" type="button" :data-kind="kind" :aria-pressed="draft.kind === kind" @click="choose(kind)">
          <img :src="giftPictures[kind]" alt="" width="256" height="256" loading="lazy" />{{ content.alertTypes[kind] }}
        </button>
      </div>
      <label>{{ content.viewer }}
        <input v-model="draft.viewer" type="text" maxlength="16" placeholder="Luna" />
      </label>
      <div v-if="draft.kind === 'gift'" class="rose-controls">
        <label for="rose-count">{{ content.roses }}</label>
        <input id="rose-count" type="number" min="1" step="1" :value="draft.roses" @change="setRoses" />
        <input v-model.number="draft.roses" class="fader" type="range" :aria-label="content.roses" min="1" max="20"
          :style="{ '--at': Math.min(1, (draft.roses - 1) / 19) }" />
      </div>
      <label v-else>{{ draft.kind === 'follow' ? content.welcome : content.alertTypes.comment }}
        <input v-model="draft.messages[draft.kind]" type="text" maxlength="36" :placeholder="draft.defaults[draft.kind]" />
      </label>
      <button class="reset-example" type="button" @click="draft.reset(); replay()"><IconRefresh aria-hidden="true" />{{ content.reset }}</button>
    </div>
    <button class="sample-scene" type="button" :data-kind="draft.kind" @click="replay">
      <img class="tele" :src="television" alt="" width="1316" height="1470" loading="lazy" />
      <span class="tele-screen">
        <GiftPit ref="pit" :contents="contents" :limit="20" :size="1.05" :floor="6" :bounce="bounces[draft.kind]" closed />
        <span class="tele-alert" data-shelf><StreamAlert :key="draft.kind + replays" v-bind="draft.preview" /></span>
      </span>
      <span class="scene-replay"><IconRefresh aria-hidden="true" />{{ content.replay }}</span>
    </button>
  </section>
</template>

<style scoped>
.editor {
  display: grid; grid-template: "copy scene" auto "controls scene" 1fr / minmax(0, 5fr) minmax(0, 7fr); gap: 0 7%;
  width: var(--page-width); margin-inline: auto; padding-block: clamp(20px, 2vw, 40px) clamp(56px, 7vw, 112px);
}
.editor-copy { grid-area: copy; padding-top: clamp(0px, 5vw, 84px); }
.editor-copy p { margin-top: 16px; color: var(--muted); font-size: clamp(16px, 1.25vw, 19px); line-height: 1.52; text-wrap: pretty; }
.editor-controls { grid-area: controls; container-type: inline-size; display: grid; align-content: start; gap: 18px; margin-top: 26px; }
.editor-controls label, .rose-controls { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 6px; font-size: 16px; font-weight: 620; }
.editor-controls #rose-count { grid-column: 2; width: 8ch; text-align: right; color: inherit; background: transparent; font-size: 24px; font-weight: 740; font-variant-numeric: tabular-nums; line-height: 1; }
.editor-controls input { grid-column: 1 / -1; }
.alert-types { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; }
.alert-types button {
  display: grid; justify-items: center; gap: 2px; padding: 12px 2px 10px; border-radius: 20px; font-size: clamp(12.5px, 4.4cqi, 15px); font-weight: 640; line-height: 1.2;
  background: var(--key); color: var(--key-ink); box-shadow: inset 0 2px 0 var(--key-light), 0 5px 0 var(--key-side);
}
.alert-types img { width: 54px; height: 54px; }
.alert-types button[aria-pressed="true"] { translate: 0 4px; background: #12b7b3; color: #04211f; box-shadow: inset 0 3px 5px #0a7f7c, 0 1px 0 #0a7f7c; }
.reset-example { justify-self: start; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; color: var(--muted); font-size: 15px; font-weight: 600; }
.reset-example:hover { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; }

.sample-scene { grid-area: scene; position: relative; align-self: start; display: block; width: 100%; aspect-ratio: 188 / 210; }
.sample-scene .tele { position: absolute; inset: 0; width: 100%; height: 100%; }
.tele-screen {
  --light: #ff3f6b; --deep: #5b1aa8;
  position: absolute; left: 9.574%; top: 37.62%; width: 80.85%; aspect-ratio: 152 / 88; display: grid; place-items: center; overflow: hidden; isolation: isolate;
  border-radius: 7.9% / 13.6%; font-size: clamp(12.5px, 1.35vw, 19px);
  background: radial-gradient(circle at 50% 62%, color-mix(in oklab, var(--light), white 45%), transparent 46%),
    repeating-conic-gradient(from 7.5deg at 50% 62%, var(--light) 0 15deg, color-mix(in oklab, var(--light), var(--deep) 62%) 15deg 30deg);
}
.sample-scene[data-kind="follow"] .tele-screen { --light: #ff7a45; --deep: #c9155f; }
.sample-scene[data-kind="comment"] .tele-screen { --light: #16c7c1; --deep: #1b4fae; }
.tele-screen::after {
  content: ""; position: absolute; inset: 0; z-index: 3; border-radius: inherit; pointer-events: none;
  background: radial-gradient(ellipse 58% 34% at 24% 5%, #ffffff57, transparent), linear-gradient(118deg, #ffffff1f 24%, transparent 24.4%);
  box-shadow: inset 0 0 0 2px #0a2a2c, inset 0 6px 16px #000a, inset 0 0 46px #1a043366;
}
.tele-alert { position: relative; z-index: 2; display: grid; max-width: 92%; margin-bottom: 22%; }
.scene-replay {
  position: absolute; left: 51%; bottom: 13.57%; translate: -50% 50%; display: inline-flex; align-items: center; gap: 8px; min-height: 34px; padding: 0 14px;
  color: #1d1a33; font-size: clamp(13px, 1.15vw, 16px); font-weight: 660; white-space: nowrap;
}
.sample-scene:hover .scene-replay { text-decoration: underline; text-underline-offset: 4px; }
.sample-scene:focus-visible { outline: none; }
.sample-scene:focus-visible .scene-replay { outline: 3px solid #1d1a33; outline-offset: 0; border-radius: 18px; }
@media (max-width: 759px) {
  .editor { grid-template: "copy" "scene" "controls" / minmax(0, 1fr); padding-top: 0; }
  .sample-scene { margin-top: 12px; }
  .editor-controls { margin-top: 14px; }
}
@media (hover: hover) {
html[data-landing-motion="on"] .alert-types button { transition: translate .08s, box-shadow .08s; }
html[data-landing-motion="on"] .alert-types img, html[data-landing-motion="on"] .scene-replay svg { transition: rotate .4s cubic-bezier(.2, .85, .3, 1.5); }
html[data-landing-motion="on"] .alert-types button:hover img { rotate: -12deg; }
html[data-landing-motion="on"] .sample-scene:hover .scene-replay svg { rotate: 180deg; }
}
</style>
