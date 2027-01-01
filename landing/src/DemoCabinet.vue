<script setup lang="ts">
import { demoInView } from './demo-visibility.ts';
import * as sound from './stage/sounds.ts';
import { paused } from './stage/motion.ts';
import type { WebAlert } from '@tiktools/overlay-sdk';
import { storyContent } from './story-content.ts';
import { computed, nextTick, onBeforeUnmount, ref, onMounted, watch, useTemplateRef, type Component } from 'vue';
import { docCopy, type DocLocale } from '../../docs/locales.ts';
import { experienceCopy } from '../../docs/experience/copy.ts';
import { landingCopy } from '../../docs/experience/landing/index.ts';
import { userGuidePath } from '../../docs/experience/landing/guides.ts';
import DemoFrame from '../../docs/.vizepress/theme/components/DemoFrame.vue';
import { toolbarCopy } from '../../docs/.vizepress/theme/demo/toolbar-copy.ts';
import type { WorkspacePanel } from '../../docs/.vizepress/theme/demo/workspace.ts';
import type { DemoFrameState, ShowcaseFrameState } from '../../docs/.vizepress/theme/demo/frame-messages.ts';
import { messageCatalogs, showcaseSteps, type ShowcaseStepId } from '../../docs/.vizepress/theme/demo/catalog.ts';
import { stageTestId } from '../../docs/.vizepress/theme/demo/test-ids.ts';
import IconLayers from '../../docs/.vizepress/theme/components/icons/IconLayers.vue';
import IconChat from '../../docs/.vizepress/theme/components/icons/IconChat.vue';
import IconCoins from '../../docs/.vizepress/theme/components/icons/IconCoins.vue';
import IconEye from '../../docs/.vizepress/theme/components/icons/IconEye.vue';
import IconFlow from '../../docs/.vizepress/theme/components/icons/IconFlow.vue';
import IconPause from '../../docs/.vizepress/theme/components/icons/IconPause.vue';
import IconPopout from '../../docs/.vizepress/theme/components/icons/IconPopout.vue';
import IconPlay from '../../docs/.vizepress/theme/components/icons/IconPlay.vue';
import type { SectionsContent } from './sections-content.ts';

const props = defineProps<{ openApp: string; locale: DocLocale; content: SectionsContent['stage']; label: string; docs: (path: string) => string }>();
const emit = defineEmits<{ signIn: [] }>();

const screen = ref<HTMLElement>();
const expanded = ref(false);
const canExpand = ref(false);
const fullDemo = useTemplateRef('fullDemo');
const screenButton = useTemplateRef('screenButton');
const screenLabels = {
  en: ['Full screen', 'Exit full screen'], es: ['Pantalla completa', 'Salir de pantalla completa'],
  pt: ['Tela cheia', 'Sair da tela cheia'], fr: ['Plein écran', 'Quitter le plein écran'],
  zh: ['全屏', '退出全屏'], ja: ['全画面表示', '全画面表示を終了'],
};
const screenLabel = computed(() => screenLabels[props.locale][Number(expanded.value)]);
function syncScreen() {
  const wasExpanded = expanded.value;
  expanded.value = document.fullscreenElement === screen.value;
  if (wasExpanded && !expanded.value) screenButton.value?.focus({ preventScroll: true });
}
async function toggleScreen() {
  try {
    if (expanded.value) await document.exitFullscreen();
    else await screen.value?.requestFullscreen();
  } catch {
    // A permissions policy can deny entry even when the browser exposes the API.
    syncScreen();
    if (expanded.value) return; // Keep the exit control if the browser is still fullscreen.
    canExpand.value = false;
    await nextTick();
    fullDemo.value?.focus({ preventScroll: true });
  }
}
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
const panel = ref<WorkspacePanel>();
const extraGuides = {
  settings: 'preferences/', analytics: 'points/statistics.html', debug: 'preferences/troubleshooting.html', plugins: 'plugins/',
} as const;
const selected = computed(() => {
  switch (panel.value) {
    case 'connections': return 'connection';
    case 'feed': return active.value === 'inspector' ? 'inspector' : 'feed';
    case 'automations': return 'automation';
    case 'points': return 'points';
    case 'alerts': return 'alerts';
    case 'plugins': return active.value === 'alerts' ? 'alerts' : 'plugins';
    case 'settings': case 'analytics': case 'debug': return panel.value;
    default: return intro.value ? 'connection' : active.value;
  }
});
const guides = { ...userGuidePath, ...extraGuides };
const guide = computed(() => props.docs('user/' + guides[selected.value]));
function panelTitle(key: 'settings' | 'analytics' | 'diagnostics' | 'plugins') {
  const navigation = messageCatalogs[props.locale]?.navigation;
  const name = typeof navigation === 'object' && navigation[key];
  return typeof name === 'string' ? name : player.value.demo;
}
const lessons = computed(() => ({
  connection: { title: copy.value.topics.connection.title, task: landing.value.connectHint },
  feed: { title: landing.value.feed, task: landing.value.stageHint },
  inspector: { title: landing.value.inspector, task: landing.value.inspectorHint },
  automation: copy.value.topics.automation,
  settings: { title: panelTitle('settings'), task: copy.value.otherTasks.settings.result },
  analytics: { title: panelTitle('analytics'), task: copy.value.otherTasks.analytics.result },
  plugins: { title: panelTitle('plugins'), task: copy.value.otherTasks.plugins.task },
  debug: { title: panelTitle('diagnostics'), task: copy.value.otherTasks.diagnostics.task },
  points: copy.value.topics.points,
  alerts: { title: landing.value.alerts, task: landing.value.alertsHint },
}));
const title = (step: ShowcaseStepId) => lessons.value[intro.value && step === 'feed' ? 'connection' : step].title;
const keyLabel = (step: ShowcaseStepId) => intro.value && step === 'feed' ? landing.value.connect : step === 'alerts' ? landing.value.alerts : landing.value.keys[step];
const playing = computed(() => intro.value ? guided.value : !showcase.value.paused);
const playLabel = computed(() => playing.value ? player.value.pause : player.value.play);

// Stage renders the editable document and its projection inside the sandbox.
// The landing owns only the opt-in audio and the visible tour controls.
function display(alert: WebAlert) {
  sound.stop('overlay');
  if (alert.sound) sound.overlay(alert.kind, alert.volume);
}

const windowElement = useTemplateRef('windowElement');
const visible = ref(false);
const foreground = ref(!document.hidden);
const automatic = ref(true);
const countdown = ref(false);
const startDelay = 6500;
let observer: IntersectionObserver | undefined;
function visibility() { foreground.value = !document.hidden; }
onMounted(() => {
  canExpand.value = document.fullscreenEnabled && typeof screen.value?.requestFullscreen === 'function'
    && typeof document.exitFullscreen === 'function';
  document.addEventListener('fullscreenchange', syncScreen);
  document.addEventListener('visibilitychange', visibility);
  observer = new IntersectionObserver(entries => {
    visible.value = demoInView(entries, innerHeight);
  }, { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
  if (windowElement.value) observer.observe(windowElement.value);
});
const inView = computed(() => visible.value && foreground.value);
watch([inView, guideReady, paused, automatic], ([seen, ready, motionOff, auto], _, cleanup) => {
  countdown.value = false;
  if (!auto || !ready) return;
  if (motionOff || !seen) {
    if (playing.value) setPlaying(false);
    return;
  }
  if (playing.value || showcase.value.done) return;
  countdown.value = true;
  const timer = setTimeout(() => {
    countdown.value = false;
    setPlaying(true);
  }, startDelay);
  cleanup(() => clearTimeout(timer));
});
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncScreen);
  observer?.disconnect();
  document.removeEventListener('visibilitychange', visibility);
  sound.stop('overlay');
});

let acknowledgedInstance: string | undefined;
function follow(state: DemoFrameState): void {
  guideReady.value = state.ready && Boolean(state.showcase);
  if (!guideReady.value) guided.value = false;
  if (!state.showcase) return;
  if (state.events || state.showcase.step !== 0 || !state.showcase.paused) intro.value = false;
  if (state.showcase.done) automatic.value = false;
  if (steps[state.showcase.step] !== 'alerts') sound.stop('overlay');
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
function panelChange(next: WorkspacePanel) {
  panel.value = next;
  // Choosing a different tool during the initial countdown cancels autoplay.
  if (intro.value && !guided.value && next !== 'connections' && next !== 'feed') automatic.value = false;
}
function goTo(index: number): void {
  if (!intro.value) automatic.value = false;
  guided.value = false;
  sound.effect(sound.cabinet.wood);
  frame.value?.command({ action: 'showcase-goto', value: index });
}
function toggle(): void {
  automatic.value = false;
  setPlaying(!playing.value);
}
function signIn(): void {
  automatic.value = false;
  setPlaying(false);
  sound.stop();
  emit('signIn');
}
defineExpose({ signIn });
function setPlaying(start: boolean): void {
  if (intro.value) guided.value = start;
  frame.value?.command({ action: start ? 'showcase-play' : 'showcase-pause' });
}
</script>

<template>
  <section ref="cabinet" class="demo" aria-labelledby="demo-heading">
    <div class="demo-heading">
      <div><h2 id="demo-heading">{{ content.title }}</h2><p>{{ content.text }}</p></div>
      <button class="landing-stage__account" type="button" aria-haspopup="dialog" @click="signIn">{{ openApp }} ↗</button>
    </div>
    <div id="demo" ref="screen" class="cabinet">
      <div class="cabinet-keys">
        <button type="button" class="landing-stage__toggle" :class="{ countdown }" :style="{ '--delay': startDelay + 'ms' }"
          :data-testid="stageTestId.tourToggle" :aria-label="playLabel" :title="playLabel"
          :disabled="!guideReady" :aria-pressed="playing" @click="toggle">
          <IconPlay v-if="!playing" aria-hidden="true" /><IconPause v-else aria-hidden="true" />
        </button>
        <ol class="landing-stage__steps" :aria-label="copy.interactive">
          <li v-for="(step, index) in steps" :key="step">
            <button type="button" class="landing-stage__step" :aria-current="(selected === step || (step === 'feed' && selected === 'connection')) ? 'step' : undefined"
              :disabled="intro && step !== 'feed'" :title="title(step)" :data-testid="stageTestId.step(step)" @click="goTo(index)">
              <component :is="icons[step]" aria-hidden="true" /><span>{{ keyLabel(step) }}</span>
            </button>
          </li>
        </ol>
      </div>
      <div ref="windowElement" class="landing-stage__window">
        <div class="landing-stage__bar">
          <span v-if="expanded" class="sample-context">{{ player.fictional }}</span>
          <button v-if="selected === 'alerts' && sound.supported()" type="button" class="stage-audio"
            :aria-pressed="sound.soundEnabled.value" :disabled="sound.soundEnabling.value" @click="sound.toggleSound()">
            <span aria-hidden="true">{{ sound.soundEnabled.value ? '✓' : '○' }}</span> {{ storyContent[locale].bench.sound }}
          </button>
          <div id="product-stage-tools" class="landing-stage__tools"></div>
          <button v-if="canExpand" ref="screenButton" class="screen-toggle" type="button" :aria-label="screenLabel" :title="screenLabel" @click="toggleScreen">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path :d="expanded ? 'M3 9h6V3 M15 3v6h6 M3 15h6v6 M15 21v-6h6' : 'M3 9V3h6 M15 3h6v6 M3 15v6h6 M15 21h6v-6'"/>
            </svg>
          </button>
          <a v-else-if="frame" ref="fullDemo" class="screen-toggle" :href="frame.fullUrl" target="_blank" rel="noopener"
            :aria-label="docCopy[locale].fullDemo" :title="docCopy[locale].fullDemo"><IconPopout aria-hidden="true" /></a>
        </div>
        <DemoFrame :key="locale" ref="frame" scenario="feed" route="/connections" :locale="locale" :title="label" showcase minimal @state="follow" @display="display" @access="signIn" @panel-change="panelChange" />
      </div>
    </div>
    <div class="demo-notes">
      <!-- Reserve the tallest localized lesson at this width. -->
      <div class="demo-lessons">
        <div v-for="(lesson, topic) in lessons" :key="topic" class="demo-lesson"
          :class="{ 'landing-showcase__lesson': topic === selected }" :aria-hidden="topic !== selected || undefined">
          <h3>{{ lesson.title }}</h3>
          <p>{{ lesson.task }}</p>
        </div>
      </div>
      <a class="landing-stage__guide" :href="guide">{{ copy.readGuide }}</a>
    </div>
  </section>
</template>

<style scoped>
.demo { width: var(--page-width); margin-inline: auto; padding-block: clamp(56px, 7vw, 112px) clamp(48px, 6vw, 96px); scroll-margin-top: 8px; }
.demo-heading { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; overflow-wrap: anywhere; }
.demo-heading h2 { max-width: 11em; }
.demo-heading p { max-width: 30rem; color: var(--muted); font-size: clamp(16px, 1.25vw, 19px); line-height: 1.52; text-wrap: pretty; }
.cabinet {
  --body: #1d1a33;
  scroll-margin-top: clamp(12px, 100svh - 830px, 170px);
  margin-top: clamp(24px, 3vw, 44px); padding: clamp(6px, 1.1vw, 16px); padding-top: 0; border-radius: clamp(20px, 2.8vw, 40px);
  background: linear-gradient(#34305a, var(--body) 86px);
  box-shadow: inset 0 2px 1px #8f89c4, inset 0 -5px 9px #0b0918, 0 34px 60px -30px #1d1a33c0;
  height: 100%;
  display: grid;
  justify-content: center;
  align-content: center;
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
.landing-stage__account, .stage-audio { display: flex; align-items: center; min-width: 4rem; min-height: 36px; }
.stage-audio { gap: 6px; font-size: 13px; font-weight: 650; }
.stage-audio[aria-pressed=true] span { color: #14b8a6; }
.landing-stage__toggle.countdown { position: relative; }
.countdown::after {
  content: ""; position: absolute; inset: -5px; border-radius: 50%;
  border: 2px solid transparent; border-top-color: #43e4dc; pointer-events: none;
  animation: tour-ready var(--delay) linear;
}
@keyframes tour-ready { to { transform: rotate(1turn); } }
.landing-stage__window { position: relative; overflow: hidden; border-radius: clamp(14px, 1.8vw, 26px); background: var(--wash); box-shadow: 0 0 0 1px #000, 0 -2px 0 1px #0b0918, 0 1px 0 1px #524c82; }
.landing-stage__bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; padding: 6px 14px; border-bottom: 1px solid var(--line); background: var(--surface); }
.landing-stage__account {
  justify-content: center; gap: 7px; padding: 0 12px; border-radius: 10px;
  color: var(--ink); background: var(--wash); border: 1px solid var(--line);
  font-size: 13px; font-weight: 650; white-space: nowrap;
}
.landing-stage__account:hover { border-color: currentColor; }
.landing-stage__tools { display: flex; align-items: center; min-width: 0; margin-left: auto; }
.landing-stage__tools :deep(:is(.demo-frame__overlay--docked, .demo-frame__overlay-zoom)) { min-width: 0; }
.landing-stage__tools :deep(.demo-frame__overlay-zoom), .landing-stage__tools :deep(.demo-frame__overlay a) { min-height: 36px; border-radius: 10px; font-size: 13px; }
.demo-notes { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 16px 40px; margin-top: 26px; }
.demo-lessons { display: grid; grid-template-columns: minmax(0, 1fr); flex: 1 1 26rem; min-width: 0; max-width: 34rem; min-height: 80px; }
.demo-lesson { grid-area: 1 / 1; }
.demo-lesson[aria-hidden="true"] { visibility: hidden; }
.demo-lesson h3 { font-size: clamp(20px, 1.7vw, 26px); font-weight: 700; letter-spacing: -.025em; }
.demo-lesson p { margin-top: 4px; color: var(--muted); font-size: 17px; line-height: 1.5; text-wrap: pretty; }
.landing-stage__guide { display: inline-flex; align-items: center; min-height: 44px; font-weight: 640; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
.landing-stage__guide:hover { text-decoration-thickness: 4px; }
@media (min-width: 760px) {
  .demo-heading { grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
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
  .landing-stage__tools { margin-left: 0; }
  .landing-stage__account { margin-left: auto; min-height: 44px; padding: 0 8px; font-size: 13px; }
  .landing-stage__bar { padding: 4px 8px; flex-wrap: wrap; gap: 4px 8px; }
  .landing-stage__tools :deep(.demo-frame__overlay-zoom) { max-width: min(29vw, 156px); min-height: 42px; }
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

.demo-heading .landing-stage__account { justify-self: start; margin: 0; background: #e41941; color: white; border: none; padding: 12px 20px; }
.sample-context { font-size: 13px; font-weight: 650; }
.screen-toggle :deep(svg) { width: 20px; height: 20px; }
.screen-toggle { flex: none; display: grid; place-items: center; width: 44px; height: 44px; color: inherit; border-radius: 10px; border: 1px solid var(--line); }
.cabinet:fullscreen { overflow: auto; background: var(--surface); margin: 0; }
</style>
