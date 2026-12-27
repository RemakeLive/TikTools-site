<script setup lang="ts">
import * as sound from './stage/sounds.ts';
import { paused } from './stage/motion.ts';
import type { WebAlert } from '@tiktools/overlay-sdk';
import { playStage } from '@tiktools/stage-alerts';
import GiftPit from './GiftPit.vue';
import { storyContent } from './story-content.ts';
import { computed, onBeforeUnmount, ref, watchPostEffect, useTemplateRef, type Component } from 'vue';
import type { DocLocale } from '../../docs/locales.ts';
import { experienceCopy } from '../../docs/experience/copy.ts';
import { landingCopy } from '../../docs/experience/landing/index.ts';
import { userGuidePath } from '../../docs/experience/landing/guides.ts';
import DemoFrame from '../../docs/.vizepress/theme/components/DemoFrame.vue';
import { toolbarCopy } from '../../docs/.vizepress/theme/demo/toolbar-copy.ts';
import type { DemoFrameState, ShowcaseFrameState } from '../../docs/.vizepress/theme/demo/frame-messages.ts';
import { showcaseSteps, type ShowcaseStepId } from '../../docs/.vizepress/theme/demo/catalog.ts';
import { stageTestId } from '../../docs/.vizepress/theme/demo/test-ids.ts';
import IconLayers from '../../docs/.vizepress/theme/components/icons/IconLayers.vue';
import IconChat from '../../docs/.vizepress/theme/components/icons/IconChat.vue';
import IconCoins from '../../docs/.vizepress/theme/components/icons/IconCoins.vue';
import IconEye from '../../docs/.vizepress/theme/components/icons/IconEye.vue';
import IconFlow from '../../docs/.vizepress/theme/components/icons/IconFlow.vue';
import IconPause from '../../docs/.vizepress/theme/components/icons/IconPause.vue';
import IconPlay from '../../docs/.vizepress/theme/components/icons/IconPlay.vue';
import type { SectionsContent } from './sections-content.ts';

const props = defineProps<{ locale: DocLocale; content: SectionsContent['stage']; label: string; docs: (path: string) => string }>();

const copy = computed(() => experienceCopy[props.locale]);
const landing = computed(() => landingCopy[props.locale]);
const player = computed(() => toolbarCopy[props.locale]);
const steps = showcaseSteps.map((step) => step.id);
const icons: Record<ShowcaseStepId, Component> = { feed: IconChat, inspector: IconEye, automation: IconFlow, points: IconCoins, alerts: IconLayers };

const frame = useTemplateRef('frame');
const cabinet = useTemplateRef('cabinet');
const intro = ref(true);
const guided = ref(false);
const guideReady = ref(false);
const showcase = ref<ShowcaseFrameState>({ step: 0, count: steps.length, paused: true, done: false });
const active = computed<ShowcaseStepId>(() => steps[Math.min(showcase.value.step, steps.length - 1)]!);
const selected = computed(() => intro.value ? 'connection' : active.value);
const lessons = computed(() => ({
  connection: { title: copy.value.topics.connection.title, task: landing.value.connectHint },
  feed: { title: landing.value.feed, task: landing.value.stageHint },
  inspector: { title: landing.value.inspector, task: landing.value.inspectorHint },
  automation: copy.value.topics.automation,
  points: copy.value.topics.points,
  alerts: { title: landing.value.alerts, task: landing.value.alertsHint },
}));
const title = (step: ShowcaseStepId) => lessons.value[intro.value && step === 'feed' ? 'connection' : step].title;
const keyLabel = (step: ShowcaseStepId) => intro.value && step === 'feed' ? landing.value.connect : step === 'alerts' ? landing.value.alerts : landing.value.keys[step];
const playing = computed(() => intro.value ? guided.value : !showcase.value.paused);
const playLabel = computed(() => playing.value ? player.value.pause : player.value.play);

const card = useTemplateRef('card');
const current = ref<WebAlert>();
const objects = { gift: 'rose', chat: 'bubble', follow: 'heart', winner: 'coin' } as const;
const displayId = ref(0);
let dismiss: ReturnType<typeof setTimeout> | undefined;
function display(alert: WebAlert) {
  clearTimeout(dismiss);
  current.value = alert;
  displayId.value++;
  sound.stop('overlay');
  if (alert.sound) sound.overlay(alert.kind, alert.volume);
  dismiss = setTimeout(() => { current.value = undefined; }, alert.durationMs);
}
watchPostEffect(cleanup => {
  if (!card.value || !current.value) return;
  cleanup(playStage(card.value, { ...current.value, image: '', position: 'left', imageSize: 48 }, paused.value));
});
onBeforeUnmount(() => {
  clearTimeout(dismiss);
  sound.stop('overlay');
});

let acknowledgedInstance: string | undefined;
function follow(state: DemoFrameState): void {
  guideReady.value = state.ready && Boolean(state.showcase);
  if (!guideReady.value) guided.value = false;
  if (!state.showcase) return;
  if (state.events || state.showcase.step !== 0 || !state.showcase.paused) intro.value = false;
  if (steps[state.showcase.step] !== 'alerts' && current.value) {
    current.value = undefined;
    sound.stop('overlay');
  }
  // Use acknowledged frame state, not an optimistic click or scroll.
  const previous = showcase.value;
  showcase.value = state.showcase;
  if (acknowledgedInstance !== state.instance) {
    acknowledgedInstance = state.instance;
    return;
  }
  if (previous.paused === state.showcase.paused && previous.step === state.showcase.step) return;
  if (!previous.paused && state.showcase.paused) sound.cabinet.stop();
  const bounds = cabinet.value?.getBoundingClientRect();
  if (!bounds || bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  if (previous.paused !== state.showcase.paused) {
    sound.effect(state.showcase.paused ? sound.cabinet.switchClick : sound.cabinet.motor);
  } else if (previous.step !== state.showcase.step && !state.showcase.paused) sound.effect(sound.cabinet.detent);
}
function goTo(index: number): void {
  guided.value = false;
  sound.effect(sound.cabinet.wood);
  frame.value?.command({ action: 'showcase-goto', value: index });
}
function toggle(): void {
  const start = !playing.value;
  if (intro.value) guided.value = start;
  frame.value?.command({ action: start ? 'showcase-play' : 'showcase-pause' });
}
</script>

<template>
  <section id="demo" ref="cabinet" class="demo" :aria-label="label">
    <div class="demo-heading">
      <h2>{{ content.title }}</h2>
      <p>{{ content.text }}</p>
    </div>
    <div class="cabinet">
      <div class="cabinet-keys">
        <button type="button" class="landing-stage__toggle" :data-testid="stageTestId.tourToggle" :aria-label="playLabel" :title="playLabel"
          :disabled="!guideReady" :aria-pressed="playing" @click="toggle">
          <IconPlay v-if="!playing" aria-hidden="true" /><IconPause v-else aria-hidden="true" />
        </button>
        <ol class="landing-stage__steps" :aria-label="copy.interactive">
          <li v-for="(step, index) in steps" :key="step">
            <button type="button" class="landing-stage__step" :aria-current="index === showcase.step ? 'step' : undefined"
              :disabled="intro && step !== 'feed'" :title="title(step)" :data-testid="stageTestId.step(step)" @click="goTo(index)">
              <component :is="icons[step]" aria-hidden="true" /><span>{{ keyLabel(step) }}</span>
            </button>
          </li>
        </ol>
      </div>
      <div class="landing-stage__window">
        <div class="landing-stage__bar">
          <button v-if="active === 'alerts' && sound.supported()" type="button" class="stage-audio"
            :aria-pressed="sound.soundEnabled.value" :disabled="sound.soundEnabling.value" @click="sound.toggleSound()">
            <span aria-hidden="true">{{ sound.soundEnabled.value ? '✓' : '○' }}</span> {{ storyContent[locale].bench.sound }}
          </button>
          <span v-else class="landing-stage__brand">TikTools</span>
          <div id="product-stage-tools" class="landing-stage__tools"></div>
        </div>
        <DemoFrame :key="locale" ref="frame" scenario="feed" route="/connections" :locale="locale" :title="label" showcase minimal @state="follow" @display="display" />
      </div>
    </div>
    <div class="demo-notes">
      <!-- Reserve the tallest localized lesson at this width. A preview uses the
           same slot without moving the guide or covering the demo controls. -->
      <div class="demo-lessons">
        <div v-for="(lesson, topic) in lessons" :key="topic" class="demo-lesson"
          :class="{ 'landing-showcase__lesson': topic === selected }" :aria-hidden="topic !== selected || undefined">
          <h3>{{ lesson.title }}</h3>
          <p>{{ lesson.task }}</p>
        </div>
        <div v-if="current" :key="displayId" ref="card" class="stage-display"
          role="status" :data-accent="current.accent" :data-object="objects[current.kind]">
          <strong>{{ current.text }}</strong>
          <div v-if="current.badge" class="stage-gifts">
            <GiftPit :contents="{ kind: objects[current.kind], count: 5 }" :limit="5" :size=".9" silent />
          </div>
        </div>
      </div>
      <a class="landing-stage__guide" :href="docs(`user/${userGuidePath[selected]}`)">{{ copy.readGuide }}</a>
    </div>
  </section>
</template>

<style scoped>
.demo { width: var(--page-width); margin-inline: auto; padding-block: clamp(56px, 7vw, 112px) clamp(48px, 6vw, 96px); scroll-margin-top: 8px; }
.demo-heading { display: grid; gap: 14px; }
.demo-heading h2 { max-width: 11em; }
.demo-heading p { max-width: 30rem; color: var(--muted); font-size: clamp(16px, 1.25vw, 19px); line-height: 1.52; text-wrap: pretty; }
.cabinet {
  --body: #1d1a33;
  margin-top: clamp(24px, 3vw, 44px); padding: clamp(6px, 1.1vw, 16px); padding-top: 0; border-radius: clamp(20px, 2.8vw, 40px);
  background: linear-gradient(#34305a, var(--body) 86px);
  box-shadow: inset 0 2px 1px #8f89c4, inset 0 -5px 9px #0b0918, 0 34px 60px -30px #1d1a33c0;
}
.cabinet-keys { display: flex; align-items: start; gap: clamp(8px, 1.3vw, 18px); padding: 0 clamp(4px, 1vw, 14px) clamp(16px, 1.7vw, 24px); }
.landing-stage__toggle {
  flex: none; display: grid; place-items: center; width: 56px; height: 56px; margin-top: 14px; border-radius: 50%; color: #fff;
  background: radial-gradient(circle at 40% 30%, #ff7085, #e21d40 56%, #a80d28);
  box-shadow: 0 0 0 4px #0e0c1e, 0 0 0 5px #6d67a3, 0 6px 10px #0008;
}
.landing-stage__toggle:disabled { opacity: .6; cursor: wait; }
.landing-stage__toggle svg { width: 20px; height: 20px; }
.landing-stage__steps { flex: 1; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: clamp(3px, .5vw, 7px); margin: 0; padding: 0; list-style: none; }
.landing-stage__step {
  position: relative; isolation: isolate; display: grid; grid-auto-flow: column; align-content: end; align-items: center; justify-content: center; gap: 9px; box-sizing: border-box; width: 100%; height: 78px; padding: 0 10px 15px;
  border-radius: 0 0 13px 13px; color: #1d1a33; font-size: clamp(14px, 1.2vw, 17px); font-weight: 650; line-height: 1.15; text-align: start; text-wrap: balance;
}
.landing-stage__step::before {
  content: ""; position: absolute; inset: 0; z-index: -1; border-radius: inherit; transform-origin: top;
  background: linear-gradient(#cdb48c, #fdf0da 22%, #fff9ec 68%, #f1dcb8);
  box-shadow: inset 0 -2px 0 #fff, inset 1px 0 0 #fff9, inset -1px 0 0 #b99c6d80, 0 7px 0 #b0905e, 0 11px 9px #0007;
}
.landing-stage__step span { min-width: 0; overflow-wrap: anywhere; }
.landing-stage__step svg { width: 18px; height: 18px; flex: none; }
.landing-stage__step:disabled { cursor: default; opacity: .62; }
.landing-stage__step:where(:enabled):hover::before { background: linear-gradient(#cdb48c, #fff6e6 22%, #fff 68%, #f7e6c8); }
.landing-stage__step[aria-current] { color: #04211f; }
.landing-stage__step[aria-current]::before {
  background: linear-gradient(#0a7f7c, #2fd3cd 26%, #58f0e8 72%, #18bcb7);
  box-shadow: inset 0 -2px 0 #c7fffb, 0 2px 0 #0a7f7c, 0 4px 14px #35e0d880;
}
.landing-stage__brand, .stage-audio { display: flex; align-items: center; min-width: 4rem; min-height: 36px; }
.stage-audio { gap: 6px; font-size: 13px; font-weight: 650; }
.stage-audio[aria-pressed=true] span { color: #14b8a6; }
.stage-display {
  --trim: #ffd06b; position: relative; grid-area: 1 / 1; align-self: center;
  display: flex; align-items: center; width: max-content; max-width: 100%; min-height: 64px;
  padding-inline: 18px; color: white; background: #231931; border: 2px solid var(--trim);
  border-radius: 22px; box-shadow: 0 8px 24px #0006; pointer-events: none;
}
.stage-display[data-accent=mint] { --trim: #69edc2; }
.stage-display[data-accent=pink] { --trim: #ff95c2; }
.stage-display strong { overflow-wrap: anywhere; max-width: 26ch; line-height: 1.25; padding-block: 10px; }
.stage-gifts { position: relative; width: clamp(80px, 14vw, 160px); height: 76px; flex: none; overflow: hidden; }
.stage-gifts :deep(.loose) { align-content: center; }
.stage-gifts :deep(.loose img) { width: 22%; }
.landing-stage__window { position: relative; overflow: hidden; border-radius: clamp(14px, 1.8vw, 26px); background: var(--wash); box-shadow: 0 0 0 1px #000, 0 -2px 0 1px #0b0918, 0 1px 0 1px #524c82; }
.landing-stage__bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 6px 14px; border-bottom: 1px solid var(--line); background: var(--surface); }
.landing-stage__brand { font-size: 15px; font-weight: 720; letter-spacing: -.03em; }
.landing-stage__tools { display: flex; align-items: center; min-width: 0; margin-left: auto; }
.landing-stage__tools :deep(:is(.demo-frame__overlay--docked, .demo-frame__overlay-zoom)) { min-width: 0; }
.landing-stage__tools :deep(.demo-frame__overlay-zoom), .landing-stage__tools :deep(.demo-frame__overlay a) { min-height: 36px; border-radius: 10px; font-size: 13px; }
.demo-notes { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 16px 40px; margin-top: 26px; }
.demo-lessons { display: grid; grid-template-columns: minmax(0, 1fr); flex: 1 1 26rem; min-width: 0; max-width: 34rem; min-height: 80px; }
.demo-lesson { grid-area: 1 / 1; }
.demo-lesson[aria-hidden="true"] { visibility: hidden; }
.demo-lessons:has(.stage-display) .landing-showcase__lesson { opacity: 0; pointer-events: none; user-select: none; }
.demo-lesson h3 { font-size: clamp(20px, 1.7vw, 26px); font-weight: 700; letter-spacing: -.025em; }
.demo-lesson p { margin-top: 4px; color: var(--muted); font-size: 17px; line-height: 1.5; text-wrap: pretty; }
.landing-stage__guide { display: inline-flex; align-items: center; min-height: 44px; font-weight: 640; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
.landing-stage__guide:hover { text-decoration-thickness: 4px; }
@media (min-width: 760px) {
  .demo-heading { grid-template-columns: 7fr 4fr; align-items: end; gap: 7%; }
  .landing-stage__step[aria-current]::before { scale: 1 calc(72 / 78); }
  .landing-stage__step[aria-current] > * { translate: 0 -3px; }
  html[data-landing-motion="on"] .landing-stage__step > * { transition: translate .1s; }
}
@media (max-width: 759px) {
  .cabinet { margin-inline: -8px; }
  .cabinet-keys { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: center; gap: 7px; padding: 6px 2px 10px; }
  .landing-stage__toggle { width: 42px; height: 42px; margin: 0 auto; box-shadow: none; }
  .landing-stage__steps, .landing-stage__steps li { display: contents; }
  .landing-stage__step {
    align-content: center; justify-content: center; gap: 4px; height: 44px; margin: 0; padding: 3px 5px;
    border-radius: 8px; font-size: 12px; line-height: 1.15; text-align: center;
  }
  .landing-stage__step::before, .landing-stage__step[aria-current]::before { box-shadow: 0 2px 0 #0005; }
  .landing-stage__step svg { width: 15px; height: 15px; }
  .landing-stage__bar { padding: 4px 8px; flex-wrap: wrap; gap: 4px 8px; }
  .landing-stage__tools :deep(.demo-frame__overlay-zoom) { max-width: min(62vw, 242px); min-height: 42px; }
  .landing-stage__tools :deep(.demo-frame__overlay a) { min-width: 42px; min-height: 42px; justify-content: center; }
}
@media (min-width: 760px) and (max-width: 949px) {
  .landing-stage__step { grid-auto-flow: row; justify-items: center; gap: 4px; padding-inline: 3px; text-align: center; }
}
@media (max-width: 419px) {
  .landing-stage__step { padding-inline: 5px; font-size: 12.5px; text-wrap: wrap; }
  .landing-stage__step svg { display: none; }
}
html[data-landing-motion="on"] .landing-stage__step::before { transition: scale .1s, box-shadow .1s; }
html[data-landing-motion="on"] .landing-showcase__lesson { animation: lesson .3s ease-out; }
@keyframes lesson { from { opacity: 0; } }
</style>
