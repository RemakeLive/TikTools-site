<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { docCopy, type DocLocale } from '../../docs/locales.ts';
import LandingPage from './LandingPage.vue';
import { dark, reduced } from './stage/motion.ts';
import { withBase } from './vizepress-shim.ts';

const props = defineProps<{ locale: DocLocale }>();
const dialog = useTemplateRef('dialog');
const access = useTemplateRef('access');
const frameHeight = ref(440);
const source = ref('');
let launcher: HTMLElement | undefined;
const workspace = ref(false);
const checking = ref(false);
const closing = ref(false);
let deadline: number | undefined;
function settled() {
  window.clearTimeout(deadline);
  checking.value = false;
}
function cancelCheck(event: KeyboardEvent) {
  if (checking.value && event.key === 'Escape') void close();
}
const marker = 'tiktools.landing.workspace';
// A reload can restore a specific workspace entry. Fresh visits always open the site.
let resume = history.state?.[marker] === true;
const landing = ref(!resume);
function remember(active: boolean) {
  try {
    const state = { ...history.state, [marker]: active };
    if (active && !resume) history.pushState(state, '');
    else history.replaceState(state, '');
  } catch { /* The current view still works when history is unavailable. */ }
}
function navigate() {
  if (history.state?.[marker] === true && !source.value) {
    resume = true;
    void open();
  } else if ((workspace.value || resume) && !history.state?.[marker]) void close();
}

function open() {
  if (source.value) return;
  launcher = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
  const url = new URL(withBase('/app/'), document.baseURI);
  url.searchParams.set('locale', props.locale);
  url.searchParams.set('entry', 'login');
  url.searchParams.set('theme', dark.value ? 'dark' : 'light');
  if (resume) url.searchParams.set('resume', '1');
  source.value = url.href;
  frameHeight.value = 440;
  // Keep the landing visible while the same-origin app validates its own session.
  // An expiry hint is enough to change the label, never to grant access.
  checking.value = true;
  deadline = window.setTimeout(close, 35_000);
}

async function close() {
  if (!source.value || closing.value) return;
  closing.value = true;
  settled();
  const returning = !landing.value;
  remember(false);
  resume = false;
  landing.value = true;
  const panel = dialog.value;
  if (panel?.open && !reduced.value) {
    // Keep native modal focus containment until the page underneath is ready.
    await nextTick();
    await Promise.allSettled(panel.getAnimations().map(animation => animation.finished));
    if (panel !== dialog.value) return;
  }
  panel?.close();
  source.value = '';
  workspace.value = false;
  closing.value = false;
  await nextTick();
  const target = launcher;
  launcher = undefined;
  const button = !returning && target && target !== document.body && target.isConnected && target.getClientRects().length
    ? target
    : document.querySelector<HTMLButtonElement>(target?.matches('.web-entry') && !returning
      ? '.menu-toggle' : '.landing-stage__account');
  if (returning) button?.scrollIntoView({ block: 'center', behavior: 'instant' });
  button?.focus({ preventScroll: true });
}

function receive(event: MessageEvent) {
  // The sandboxed demo is never an authentication endpoint. Only accept
  // lifecycle messages from the app frame created for this access attempt.
  if (closing.value || !source.value || event.origin !== location.origin || !access.value?.contentWindow
      || event.source !== access.value.contentWindow) return;
  if (event.data === 'tiktools:workspace-logout') return void close();
  if (workspace.value) return;
  if (event.data === 'tiktools:login-close') return void close();
  if (event.data === 'tiktools:login-ready') {
    settled();
    if (!dialog.value?.open) dialog.value?.showModal();
    return;
  }
  if (event.data?.type === 'tiktools:login-size' && Number.isFinite(event.data.height)) {
    frameHeight.value = Math.max(240, Math.min(1200, event.data.height));
  }
  if (event.data !== 'tiktools:workspace-ready') return;
  settled();
  remember(true);
  // Unmount the landing, including its simulation, tour, sounds and WebGL.
  // Keep the original authenticated document in place as the dialog expands.
  workspace.value = true;
  landing.value = false;
  void nextTick(() => {
    if (!dialog.value?.open) dialog.value?.showModal();
    access.value?.focus();
  });
}

onMounted(() => {
  window.addEventListener('keydown', cancelCheck);
  window.addEventListener('message', receive);
  window.addEventListener('popstate', navigate);
  if (resume) void open();
});
onBeforeUnmount(() => {
  settled();
  window.removeEventListener('keydown', cancelCheck);
  window.removeEventListener('message', receive);
  window.removeEventListener('popstate', navigate);
});
</script>

<template>
  <LandingPage v-if="landing" :locale="locale" @sign-in="open" />
  <div v-if="checking && !landing" class="web-resume">
    <img src="../../design/signal.svg" alt="" width="32" height="32">
    <strong>RemakeLive Studio</strong>
    <progress aria-label="RemakeLive Studio web" />
    <button type="button" @click="close">{{ docCopy[locale].loadDemo }}</button>
  </div>
  <progress v-else-if="checking" class="web-access-progress" aria-label="RemakeLive Studio web" />
  <dialog v-if="source" ref="dialog" class="web-access" :class="{ 'web-access--workspace': workspace, 'web-access--closing': closing }"
    aria-label="RemakeLive Studio web" @cancel.prevent="!workspace && close()">
    <header v-show="!workspace">
      <img src="../../design/signal.svg" alt="" width="22" height="22">
      <strong>RemakeLive Studio</strong>
      <button type="button" :aria-label="docCopy[locale].close" @click="close">
        <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" stroke-width="1.75" stroke-linecap="round">
          <path d="m5 5 10 10M15 5 5 15" />
        </svg>
      </button>
    </header>
    <iframe ref="access" :src="source" :height="frameHeight" title="RemakeLive Studio web" referrerpolicy="no-referrer" />
  </dialog>
</template>

<style>
html:has(.web-access[open]) { overflow: hidden; }
.web-resume {
  display: grid; min-height: 100dvh; place-content: center; justify-items: center;
  gap: 16px; color: var(--ink); background: var(--surface);
}
.web-resume progress { height: 5px; accent-color: var(--ink); }
.web-resume button {
  min-height: 44px; padding: 0 16px; font: inherit; cursor: pointer; color: inherit;
  border-radius: 10px; border: 1px solid var(--line); background: var(--wash);
}
.web-resume button:hover { border-color: currentColor; }
.web-access-progress {
  position: fixed; inset: 0 0 auto; width: 100%; height: 4px; z-index: 1000;
  border: 0; accent-color: var(--ink); pointer-events: none;
}
.web-access {
  box-sizing: border-box; width: 440px; max-width: calc(100vw - 24px); max-height: calc(100dvh - 24px);
  margin: auto; padding: 0; background: var(--surface); color: var(--ink);
  border: 1px solid var(--line); border-radius: 20px; box-shadow: 0 18px 64px #0005;
}
.web-access::backdrop { background: color-mix(in srgb, var(--ink) 32%, transparent); backdrop-filter: blur(4px); }
html.dark .web-access::backdrop { background: #070815b8; }
.web-access header {
  display: flex; align-items: center; justify-content: center; gap: 9px;
  position: relative; min-height: 52px; padding-inline: 48px; border-bottom: 1px solid var(--line);
}
.web-access strong { font-size: 15px; font-weight: 650; }
.web-access button {
  position: absolute; inset-inline-end: 6px; display: grid; place-items: center; width: 44px; height: 44px;
  border-radius: 10px; border: 0; background: transparent; color: inherit; cursor: pointer;
}
.web-access button:hover { background: var(--wash); }
.web-access button:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
.web-access iframe { display: block; width: 100%; border: 0; }
.web-access--workspace {
  inset: 0; width: 100%; max-width: none; height: 100dvh; max-height: none;
  margin: 0; border: 0; border-radius: 0; overflow: hidden;
}
.web-access--workspace iframe { height: 100%; }
/* Resize only the login form. The workspace receives its final viewport immediately. */
html[data-landing-motion="on"] .web-access:not(.web-access--workspace) iframe {
  transition: height 180ms ease-out;
}
html[data-landing-motion="on"] .web-access[open] {
  transition: opacity 150ms ease-out, transform 180ms ease-out;
}
html[data-landing-motion="on"] .web-access[open]::backdrop {
  transition: opacity 150ms ease-out;
}
@starting-style {
  html[data-landing-motion="on"] .web-access[open],
  html[data-landing-motion="on"] .web-access[open]::backdrop { opacity: 0; }
  html[data-landing-motion="on"] .web-access[open] { transform: translateY(8px); }
}
html[data-landing-motion="on"] .web-access--workspace[open] {
  animation: workspace-enter 220ms ease-out;
}
@keyframes workspace-enter {
  from { opacity: 0; transform: scale(.985); }
  to { opacity: 1; transform: scale(1); }
}
html[data-landing-motion="on"] .web-access--closing[open] {
  animation: none;
  opacity: 0;
  transform: translateY(6px);
}
.web-access--closing::backdrop { opacity: 0; }
</style>
