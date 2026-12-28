<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { docCopy, type DocLocale } from '../../docs/locales.ts';
import LandingPage from './LandingPage.vue';
import { dark } from './stage/motion.ts';
import { withBase } from './vizepress-shim.ts';

const props = defineProps<{ locale: DocLocale }>();
const dialog = useTemplateRef('dialog');
const access = useTemplateRef('access');
const frameHeight = ref(440);
const source = ref('');
let launcher: HTMLElement | undefined;
const workspace = ref(false);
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

async function open() {
  if (source.value) return;
  launcher = document.activeElement instanceof HTMLElement ? document.activeElement : undefined;
  const url = new URL(withBase('/app/'), document.baseURI);
  url.searchParams.set('locale', props.locale);
  url.searchParams.set('entry', 'login');
  url.searchParams.set('theme', dark.value ? 'dark' : 'light');
  if (resume) url.searchParams.set('resume', '1');
  source.value = url.href;
  frameHeight.value = 440;
  await nextTick();
  dialog.value?.showModal();
}

async function close() {
  if (!source.value) return;
  const returning = !landing.value;
  remember(false);
  resume = false;
  dialog.value?.close();
  source.value = '';
  workspace.value = false;
  landing.value = true;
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
  if (!source.value || event.origin !== location.origin || !access.value?.contentWindow
      || event.source !== access.value.contentWindow) return;
  if (event.data === 'tiktools:workspace-logout') return void close();
  if (workspace.value) return;
  if (event.data === 'tiktools:login-close') return void close();
  if (event.data?.type === 'tiktools:login-size' && Number.isFinite(event.data.height)) {
    frameHeight.value = Math.max(240, Math.min(1200, event.data.height));
  }
  if (event.data !== 'tiktools:workspace-ready') return;
  remember(true);
  // Unmount the landing, including its simulation, tour, sounds and WebGL.
  // Keep the original authenticated document in place as the dialog expands.
  workspace.value = true;
  landing.value = false;
  void nextTick(() => access.value?.focus());
}

onMounted(() => {
  window.addEventListener('message', receive);
  window.addEventListener('popstate', navigate);
  if (resume) void open();
});
onBeforeUnmount(() => {
  window.removeEventListener('message', receive);
  window.removeEventListener('popstate', navigate);
});
</script>

<template>
  <LandingPage v-if="landing" :locale="locale" @sign-in="open" />
  <dialog v-if="source" ref="dialog" class="web-access" :class="{ 'web-access--workspace': workspace }"
    aria-label="TikTools web" @cancel.prevent="!workspace && close()">
    <header v-show="!workspace">
      <img src="../../design/signal.svg" alt="" width="22" height="22">
      <strong>TikTools web</strong>
      <button type="button" :aria-label="docCopy[locale].close" @click="close">
        <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" stroke-width="1.75" stroke-linecap="round">
          <path d="m5 5 10 10M15 5 5 15" />
        </svg>
      </button>
    </header>
    <iframe ref="access" :src="source" :height="frameHeight" title="TikTools web" referrerpolicy="no-referrer" />
  </dialog>
</template>

<style scoped>
:global(html:has(.web-access[open])) { overflow: hidden; }
.web-access {
  box-sizing: border-box; width: 432px; max-width: calc(100vw - 24px); max-height: calc(100dvh - 24px);
  margin: auto; padding: 0; background: var(--surface); color: var(--ink);
  border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 22px 72px #0004;
}
.web-access::backdrop { background: #070815aa; }
.web-access header { display: flex; align-items: center; gap: 10px; padding: 2px 6px 2px clamp(18px, 5vw, 26px); border-bottom: 1px solid var(--line); }
.web-access strong { font-size: 15px; font-weight: 650; }
.web-access button {
  margin-left: auto; display: grid; place-items: center; width: 44px; height: 44px;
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
</style>
