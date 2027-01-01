<script setup lang="ts">
import { displayReceiver, type WebAlert } from '@tiktools/overlay-sdk';
import { computed, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { useData, withBase } from '@remakelive/vizepress';
import { docCopy, documentLocale } from '../../../locales.ts';
import { experienceCopy } from '../../../experience/copy.ts';
import type { Topic } from '../../../experience/types.ts';
import { standalonePanel, workspaceNotice, type WorkspacePanel } from '../demo/workspace.ts';
import { parseDemoOptions } from '../demo/scenarios.ts';
import { frameCopy } from '../../../experience/frame/index.ts';
import { toolbarCopy } from '../demo/toolbar-copy.ts';
import { isDemoFrameState, parseFrameCommand, type DemoFrameState, type FrameAction } from '../demo/frame-messages.ts';
import { demoParam, demoSearchParams, frameMessageType, frameOnlyParams } from '../demo/contract.ts';
import { frameTestId } from '../demo/test-ids.ts';
import IconPlay from './icons/IconPlay.vue';
import IconPause from './icons/IconPause.vue';
import IconRefresh from './icons/IconRefresh.vue';
import IconChevronRight from './icons/IconChevronRight.vue';
import IconPopout from './icons/IconPopout.vue';

const props = defineProps<{ scenario: string; locale?: string; route?: string; tour?: string; title: string; panel?: 'connection' | 'feed' | 'automation' | 'points'; autoload?: boolean; minimal?: boolean; showcase?: boolean; initialEvents?: number; scale?: 0.25 | 0.5 | 0.75 | 1; viewportHeight?: number }>();
const emit = defineEmits<{ state: [DemoFrameState]; display: [alert: WebAlert]; access: []; panelChange: [panel: WorkspacePanel] }>();
/** Logical width of the demo document; the CSS below mirrors it with literal px. */
const FRAME_WIDTH = 1280;
/** Logical frame heights in px; measured content is clamped to min..max. */
const logicalHeights = { showcase: 720, connection: 480, default: 800 };
const FIT_ZOOM = 'fit';
/** The landing page docks the showcase tools in its toolbar. */
const chromeTargetSelector = '#product-stage-tools';
const { lang, isDark } = useData();
const ready = ref(false);
const mounted = ref(false);
const chromeTarget = ref(false);
const root = ref<HTMLElement | null>(null);
const iframe = ref<HTMLIFrameElement | null>(null);
const measuredWidth = ref(0);
const measuredHeight = ref(0);
const zoom = ref(props.scale ? String(props.scale) : FIT_ZOOM);
const zoomLevels = [0.25, 0.5, 0.75, 1];
const visiblePanel = ref<WorkspacePanel>();
const runtime = ref<DemoFrameState | null>(null);
const logicalHeight = computed(() => {
  if (props.viewportHeight) return props.viewportHeight;
  if (props.showcase) return logicalHeights.showcase;
  if (!props.minimal && props.panel === 'connection') return logicalHeights.connection;
  if (props.minimal && measuredHeight.value) return measuredHeight.value;
  return logicalHeights.default;
});
// The showcase can use the app's responsive layout at native scale.
// Article walkthroughs and explicit zoom levels keep desktop coordinates.
const fitScale = computed(() => props.showcase ? 1 : Math.min(1, (measuredWidth.value || FRAME_WIDTH) / FRAME_WIDTH));
const effectiveScale = computed(() => zoom.value === FIT_ZOOM ? fitScale.value : Number(zoom.value));
const frameStyle = computed(() => ({ '--frame-scale': String(effectiveScale.value), '--frame-height': String(logicalHeight.value) }));
const canRun = computed(() => runtime.value?.ready && !runtime.value.busy && runtime.value.status !== 'limit');
let observer: ResizeObserver | undefined;
const instance = ref(`docs-${useId().replaceAll(/[^a-zA-Z0-9_-]/g, '_')}`);
let syncThemeOnReady = false;
let receiveDisplay: ReturnType<typeof displayReceiver> | undefined;
watch(instance, () => { receiveDisplay = undefined; }, { flush: 'sync' });
function receiveState(event: MessageEvent) {
  // All opaque documents serialize their origin as "null". Bind the report to
  // this live frame and the ID we generated before letting it update the UI.
  const source = iframe.value?.contentWindow;
  if (!source || event.source !== source || event.origin !== 'null') return;
  if (props.showcase) {
    const notice = workspaceNotice(event.data, instance.value);
    if (notice === 'access') return emit('access');
    if (notice) {
      visiblePanel.value = notice;
      return emit('panelChange', notice);
    }
    receiveDisplay ??= displayReceiver(source, 'null', instance.value);
    const alert = receiveDisplay(event);
    if (alert) return emit('display', alert);
  }
  if (!isDemoFrameState(event.data) || event.data.instance !== instance.value) return;
  const { height } = event.data;
  if (props.minimal && !props.showcase && height !== undefined && Math.abs(height - measuredHeight.value) > 8) {
    measuredHeight.value = height;
  }
  runtime.value = event.data;
  if (syncThemeOnReady && event.data.ready) {
    syncThemeOnReady = false;
    command({ action: 'theme', value: isDark.value ? 'dark' : 'light' });
  }
  emit('state', event.data);
}
onMounted(() => {
  instance.value = `docs-${crypto.randomUUID()}`;
  measuredWidth.value = root.value?.clientWidth ?? FRAME_WIDTH;
  observer = new ResizeObserver(entries => { measuredWidth.value = entries[0]?.contentRect.width ?? FRAME_WIDTH; });
  if (root.value) observer.observe(root.value);
  window.addEventListener('message', receiveState);
  chromeTarget.value = Boolean(document.querySelector(chromeTargetSelector));
  mounted.value = true;
});
onBeforeUnmount(() => { observer?.disconnect(); window.removeEventListener('message', receiveState); });
const articleLocale = computed(() => documentLocale(lang.value));
const t = computed(() => docCopy[articleLocale.value]);
// Locale for chrome and copy. The iframe URL uses the raw prop instead (see `url`).
const frameLocale = computed(() => documentLocale(props.locale ?? lang.value));
const copy = computed(() => experienceCopy[frameLocale.value]);
const labels = computed(() => frameCopy[frameLocale.value]);
const fitPercent = computed(() => `${Math.round(fitScale.value * 100)}%`);
const fitLabel = computed(() => props.showcase && measuredWidth.value < 540
  ? labels.value.fit
  : `${labels.value.fit} (${fitPercent.value})`);
const zoomOptions = computed(() => [
  { value: FIT_ZOOM, label: fitLabel.value },
  ...zoomLevels.map((level) => ({ value: String(level), label: `${level * 100}%` })),
]);
const player = computed(() => toolbarCopy[frameLocale.value]);
const topic = computed<Topic>(() => ['automation', 'points'].includes(props.scenario) ? props.scenario as Topic : 'connection');
// Snapshot only: changing the docs theme must not reload the iframe. Live
// changes are forwarded through the bounded frame command bridge.
const initialTheme = isDark.value ? 'dark' : 'light';
const url = computed(() => {
  // Showcase owns the frame, so tour, embed and events are dropped for it.
  const params = demoSearchParams({
    [demoParam.scenario]: props.scenario,
    [demoParam.locale]: props.locale ?? articleLocale.value,
    [demoParam.instance]: instance.value,
    [demoParam.framed]: true,
    [demoParam.fit]: props.minimal && !props.showcase && !props.viewportHeight,
    [demoParam.theme]: initialTheme,
    [demoParam.route]: props.route,
    [demoParam.tour]: props.showcase || props.panel ? undefined : props.tour,
    [demoParam.embed]: props.showcase ? undefined : props.panel,
    [demoParam.events]: props.showcase ? undefined : props.initialEvents,
    [demoParam.showcase]: props.showcase,
  });
  const valid = parseDemoOptions(params.toString());
  return `${withBase('/demo/')}?${params}${valid.route ? `#${valid.route}` : ''}`;
});
const fullUrl = computed(() => {
  const [head = '', hash] = url.value.split('#');
  const clean = new URLSearchParams(head.split('?')[1]);
  for (const key of frameOnlyParams) clean.delete(key);
  if (props.showcase && visiblePanel.value) {
    const { scenario, route } = standalonePanel(visiblePanel.value);
    clean.set(demoParam.scenario, scenario);
    clean.set(demoParam.route, route);
    return withBase('/demo/') + '?' + clean + '#' + route;
  }
  return `${withBase('/demo/')}?${clean}${hash ? `#${hash}` : ''}`;
});
/** A step chosen before the demo is ready would be ignored by it; keep the latest and send it on ready. */
let queuedStep: FrameAction | null = null;
function command(action: FrameAction) {
  if (!runtime.value?.ready || (action.action.startsWith('showcase-') && !runtime.value.showcase)) {
    if (action.action === 'showcase-goto') queuedStep = action;
    return;
  }
  const target = iframe.value?.contentWindow;
  const envelope = { ...action, type: frameMessageType.command, instance: instance.value };
  const allowed = parseFrameCommand(envelope, instance.value);
  if (!target || !allowed) return;
  // Opaque destinations require '*'. Only send the public playback controls
  // reconstructed by the allowlist, never arbitrary values from callers.
  target.postMessage({ type: frameMessageType.command, instance: instance.value, ...allowed }, '*');
  if (action.action === 'reset') { ready.value = false; runtime.value = null; }
}
function frameLoaded() {
  receiveDisplay = undefined;
  ready.value = true;
  // A tour can replace a ready document with another ready document. Load
  // can precede the new demo's message listener, so wait for its own report.
  syncThemeOnReady = true;
}
defineExpose({ command, fullUrl });
watch([() => runtime.value?.ready, () => Boolean(runtime.value?.showcase), isDark], ([frameReady, showcaseReady, dark]) => {
  if (!frameReady) return;
  command({ action: 'theme', value: dark ? 'dark' : 'light' });
  if (queuedStep && showcaseReady) { const queued = queuedStep; queuedStep = null; command(queued); }
});
</script>

<template>
  <section ref="root" class="demo-frame" :class="{ 'demo-frame--focused': panel, 'demo-frame--minimal': minimal, 'demo-frame--fit': zoom === FIT_ZOOM, 'demo-frame--showcase': showcase }" :style="frameStyle" :data-panel="panel" :aria-label="title">
    <div v-if="!minimal" class="demo-frame__bar">
      <span class="demo-frame__dot" />
      <strong class="demo-frame__title">{{ title }}<small class="demo-frame__demo-tag">demo:{{ props.scenario }}</small></strong>
      <div v-if="runtime" class="demo-frame__tools" role="group" :aria-label="copy.interactive">
        <button type="button" :data-testid="frameTestId.play" :aria-label="runtime?.paused === false ? player.pause : player.play" :title="runtime?.paused === false ? player.pause : player.play" :aria-pressed="runtime?.paused === false" :disabled="!canRun" @click="command({ action:'play' })"><IconPause v-if="runtime?.paused === false" /><IconPlay v-else /></button>
        <button type="button" :data-testid="frameTestId.step" :aria-label="player.step" :title="player.step" :disabled="!canRun" @click="command({ action:'step' })"><IconChevronRight /></button>
        <button type="button" :data-testid="frameTestId.reset" :aria-label="copy.reset" :title="copy.reset" :disabled="!runtime?.ready" @click="command({ action:'reset' })"><IconRefresh /></button>
        <output v-if="runtime" class="demo-frame__count" :aria-label="player.events">{{ runtime.events }}</output>
        <select v-if="panel === 'connection'" class="demo-frame__case" :aria-label="copy.connectionStates.label" :value="runtime?.connectionCase ?? 'normal'" :disabled="!runtime?.ready" @change="command({ action:'connection-case', value:($event.target as HTMLSelectElement).value as 'normal' | 'offline' | 'auth' })"><option value="normal">{{ copy.connectionStates.normal }}</option><option value="offline">{{ copy.connectionStates.offline }}</option><option value="auth">{{ copy.connectionStates.auth }}</option></select>
      </div>
    </div>
    <p v-if="panel === 'connection' && runtime && runtime.connectionCase !== 'normal'" class="demo-frame__recovery" role="status">{{ runtime.connectionCase === 'offline' ? copy.connectionStates.offlineHelp : copy.connectionStates.authHelp }}</p>
    <p v-if="!mounted" class="demo-frame__loading" role="status">{{ copy.loading }}</p>
    <template v-else>
      <div class="demo-frame__viewport">
        <p v-if="!ready" class="demo-frame__loading" role="status">{{ copy.loading }}</p>
        <Teleport
          :to="chromeTargetSelector"
          :disabled="!minimal || !chromeTarget"
        >
          <div
            class="demo-frame__overlay"
            :class="{ 'demo-frame__overlay--docked': minimal && chromeTarget }"
          >
            <a v-if="!showcase"
              :href="fullUrl"
              target="_blank"
              rel="noopener"
              :aria-label="t.fullDemo"
              :title="t.fullDemo"
            ><IconPopout /><span class="demo-frame__overlay-label">{{ t.fullDemo }}</span></a>
            <select
              v-model="zoom"
              class="demo-frame__overlay-zoom"
              :aria-label="labels.zoom"
              :title="labels.desktop"
              :data-testid="frameTestId.zoom"
            >
              <option v-for="option in zoomOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
            </select>
          </div>
        </Teleport>
        <div class="demo-frame__canvas"><iframe ref="iframe" :src="url" :title="title" :loading="autoload ? 'eager' : 'lazy'" :style="{ visibility:measuredWidth ? 'visible' : 'hidden' }" :sandbox="showcase ? 'allow-scripts allow-downloads' : 'allow-scripts'" referrerpolicy="no-referrer" @load="frameLoaded" /></div>
      </div>
    </template>
    <div v-if="panel && !minimal" class="demo-frame__outcome"><span aria-hidden="true">↳</span><p><b>{{ panel === 'feed' ? copy.success : copy.task }}</b> {{ panel === 'feed' ? copy.topics[topic].result : copy.topics[topic].task }}</p></div>
  </section>
</template>

<style scoped>
.demo-frame { margin: 1.5rem 0; overflow:hidden; border: 1px solid var(--vp-c-divider); border-radius:12px; background:var(--vp-c-bg-soft); }
.demo-frame__bar { display:flex; align-items:center; flex-wrap:wrap; gap:8px 14px; padding:12px 18px; font-size:13px; }
.demo-frame__dot { width:7px; height:7px; border-radius:50%; background:var(--vp-c-brand-1); flex-shrink:0; }
.demo-frame__title { display:inline-flex; align-items:baseline; gap:8px; font-weight:600; }
.demo-frame__demo-tag { color:var(--vp-c-text-3); font:10px var(--vp-font-family-mono); font-weight:400; opacity:0; transition:opacity .15s; }
.demo-frame__bar:hover .demo-frame__demo-tag,
.demo-frame__title:focus-visible .demo-frame__demo-tag { opacity:1; }
.demo-frame__tools { display:flex; align-items:center; justify-content:flex-end; flex-wrap:wrap; gap:6px; flex:1 1 auto; min-width:0; margin-left:auto; }
.demo-frame__tools > button { display:grid; place-items:center; width:30px; height:30px; padding:6px; flex:none; border:1px solid var(--vp-c-divider); border-radius:5px; background:var(--vp-c-bg); color:var(--vp-c-text-1); cursor:pointer; font-weight:600; }
.demo-frame__tools > button:disabled { opacity:.45; cursor:default; }
.demo-frame__tools svg { width:15px; height:15px; }
.demo-frame__count { padding:0 4px; color:var(--vp-c-text-2); font-size:10px; font-variant-numeric:tabular-nums; }
.demo-frame__case { padding:5px 8px; min-height:30px; max-width:190px; min-width:0; border:1px solid var(--vp-c-divider); border-radius:5px; background:var(--vp-c-bg); color:var(--vp-c-text-1); font:11px var(--vp-font-family-base); cursor:pointer; }
.demo-frame__overlay-zoom { padding:5px 8px; min-height:30px; border:1px solid var(--vp-c-divider); border-radius:6px; background:var(--vp-c-bg); color:var(--vp-c-text-1); font:11px var(--vp-font-family-base); cursor:pointer; }
.demo-frame__recovery { margin:0; padding:10px 14px; font-size:12px; line-height:1.7; border-top:1px solid var(--vp-c-divider); }
.demo-frame :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
/* Keep horizontal scroll inside the frame, but let vertical scroll chain to
   the article so the wheel never dies when the pointer is over the demo. */
.demo-frame__viewport { position:relative; overflow:auto; overscroll-behavior-x:contain; overscroll-behavior-y:auto; background:var(--vp-c-bg-soft); }
.demo-frame__overlay { position:absolute; z-index:3; top:10px; right:12px; display:flex; align-items:center; gap:8px; opacity:0; pointer-events:none; transition:opacity .15s; }
.demo-frame:hover .demo-frame__overlay,
.demo-frame:focus-within .demo-frame__overlay { opacity:1; pointer-events:auto; }
.demo-frame__overlay--docked { position:static; opacity:1; pointer-events:auto; transition:none; }
.demo-frame__overlay a { display:inline-flex; align-items:center; gap:6px; padding:5px 8px; border:1px solid var(--vp-c-divider); border-radius:6px; background:var(--vp-c-bg); color:var(--vp-c-text-1); text-decoration:none; }
.demo-frame__overlay svg { width:14px; height:14px; }
.demo-frame__overlay-label { color:inherit; font-size:12px; transition:opacity .15s; }
/* Literal 1280px values below mirror FRAME_WIDTH in the script. */
.demo-frame__canvas { position:relative; width:calc(1280px * var(--frame-scale)); height:calc(var(--frame-height) * 1px * var(--frame-scale)); margin-inline:auto; }
.demo-frame--fit .demo-frame__canvas { width:min(100%,1280px); height:auto; aspect-ratio:1280 / var(--frame-height); }
.demo-frame iframe { position:absolute; top:0; left:0; display:block; width:1280px; max-width:none; height:calc(var(--frame-height) * 1px); border:0; transform:scale(var(--frame-scale)); transform-origin:top left; }
.demo-frame--showcase.demo-frame--fit .demo-frame__canvas { min-height:clamp(500px,70svh,660px); }
.fullscreen .demo-frame_canvas { width: auto;}
.demo-frame--showcase.demo-frame--fit iframe { width:100%; height:100%; }
.demo-frame--minimal { margin:0; border:0; border-radius:0; }
.demo-frame__outcome { display:flex; gap:10px; padding:12px 18px; border-top:1px solid var(--vp-c-divider); color:var(--vp-c-text-2); font-size:12px; line-height:1.6; }
.demo-frame__outcome p { margin:0; }
.demo-frame__loading { margin:0; padding:24px 18px; font-size:13px; text-align:center; background:var(--vp-c-bg-soft); color:var(--vp-c-text-2); }
.demo-frame__viewport .demo-frame__loading { position:absolute; z-index:1; inset:0; display:grid; place-items:center; padding:12px 18px; pointer-events:none; }
@media(max-width:600px) {
  .demo-frame--showcase.demo-frame--fit .demo-frame__canvas { min-height:clamp(440px,100svh - 190px,640px); }
  .demo-frame__case { max-width:155px; } .demo-frame__overlay-label { display:none; } }
</style>
