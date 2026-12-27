<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';
import { paused } from './stage/motion.ts';
import * as sound from './stage/sounds.ts';
import signal from '../../design/signal.svg';
import type { DocLocale } from '../../docs/locales.ts';
import { providerContent, providers } from './providers-content.ts';
defineProps<{ locale: DocLocale }>();

// The first two inputs illustrate a signal. The dashed SDK port is an
// extension point, so it never transmits or lights the receiver.
const cables = [
  { name: 'tiktok', across: 'M0 50H22Q44 50 44 76V122Q44 150 76 150H120', down: 'M0 50H12Q26 50 26 67V316' },
  { name: 'twitch', across: 'M0 150H120', down: 'M0 150H12Q26 150 26 167V316' },
  { name: 'sdk', across: 'M0 250H22Q60 250 60 228V178Q60 150 84 150', down: 'M0 250H26' },
] as const;
// Use the same breakpoint as the stacked deck. A rotation starts the
// new route and the receiving light together, keeping the keys focused.
const stacked = matchMedia('(max-width: 560px)');
const direction = ref<'down' | 'across'>(stacked.matches ? 'down' : 'across');
function orient() { direction.value = stacked.matches ? 'down' : 'across'; }
const panel = useTemplateRef('panel');
const visible = ref(false);
const hidden = ref(document.hidden);
const hover = ref('');
const focus = ref('');
// Rekey only the moving lights when the source changes. Changing the
// duration of an existing CSS animation would keep its old start time.
const lane = computed(() => focus.value || hover.value);
const lightKey = computed(() => direction.value + lane.value);
const signals = computed(() => cables.filter(cable => cable.name !== 'sdk' && (!lane.value || lane.value === cable.name)));
let observer: IntersectionObserver | undefined;
function visibility() { hidden.value = document.hidden; }
onMounted(() => {
  if (!panel.value) return;
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) visible.value = entry.isIntersecting;
  });
  observer.observe(panel.value);
  stacked.addEventListener('change', orient);
  document.addEventListener('visibilitychange', visibility);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  stacked.removeEventListener('change', orient);
  document.removeEventListener('visibilitychange', visibility);
});
</script>

<template>
  <section class="providers" id="providers" aria-labelledby="providers-title">
    <div class="provider-layout">
      <div class="provider-copy">
        <h2 id="providers-title">{{ providerContent[locale].title }}</h2>
        <p>{{ providerContent[locale].lead }}</p>
        <p class="providers-note">{{ providerContent[locale].note }}</p>
      </div>
      <div ref="panel" class="provider-console" :data-running="(visible && !hidden && !paused) || undefined"
        :data-lane="lane || undefined">
        <div class="provider-deck">
          <ul class="provider-inputs">
            <li>
              <a class="provider-key tiktok" :href="providers.tiktok" @click="sound.effect(sound.cable)"
                @pointerenter="hover = $event.pointerType === 'touch' ? '' : 'tiktok'" @pointerleave="hover = ''"
                @focus="focus = 'tiktok'" @blur="focus = ''">
                <span class="provider-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" focusable="false">
                    <path d="M25 9h7c0 7 3 10 10 11v7c-4 0-8-2-10-4v13a12 12 0 1 1-12-12v7a5 5 0 1 0 5 5Z" fill="#25f4ee" transform="translate(-2 1)"/>
                    <path d="M25 9h7c0 7 3 10 10 11v7c-4 0-8-2-10-4v13a12 12 0 1 1-12-12v7a5 5 0 1 0 5 5Z" fill="#fe2c55" transform="translate(2 -1)"/>
                    <path d="M25 9h7c0 7 3 10 10 11v7c-4 0-8-2-10-4v13a12 12 0 1 1-12-12v7a5 5 0 1 0 5 5Z" fill="white"/>
                  </svg>
                </span>
                <span class="provider-label"><strong>TikTok LIVE</strong><span>{{ providerContent[locale].initial }}</span></span>
                <span :key="lightKey" class="provider-jack" aria-hidden="true"></span>
              </a>
            </li>
            <li>
              <a class="provider-key twitch" :href="providers.twitch" @click="sound.effect(sound.cable)"
                @pointerenter="hover = $event.pointerType === 'touch' ? '' : 'twitch'" @pointerleave="hover = ''"
                @focus="focus = 'twitch'" @blur="focus = ''">
                <span class="provider-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" focusable="false"><path fill="white" d="M9 5h34v25L31 42H22l-6 6v-6H9V5Zm5 5v22h7v7l7-7h8l2-3V10H14Z"/><path d="M23 15h4v11h-4zm10 0h4v11h-4z" fill="white"/></svg>
                </span>
                <span class="provider-label"><strong>Twitch</strong><span>{{ providerContent[locale].available }}</span></span>
                <span :key="lightKey" class="provider-jack" aria-hidden="true"></span>
              </a>
            </li>
            <li>
              <a class="provider-key expansion" :href="providers.sdk" @click="sound.effect(sound.cable)"
                @pointerenter="hover = $event.pointerType === 'touch' ? '' : 'sdk'" @pointerleave="hover = ''"
                @focus="focus = 'sdk'" @blur="focus = ''">
                <span class="provider-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" focusable="false"><circle cx="24" cy="24" r="17" stroke="currentColor" stroke-width="3" stroke-dasharray="5 5"/><path d="M24 15v18M15 24h18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></span>
                <span class="provider-label"><strong>Provider SDK</strong><span>{{ providerContent[locale].sdk }}</span></span>
                <span class="provider-jack" aria-hidden="true"></span>
              </a>
            </li>
          </ul>
          <div class="patch-wires" aria-hidden="true">
            <div :key="direction" class="patch-route" :class="direction">
              <svg :viewBox="direction === 'across' ? '0 0 120 300' : '0 0 44 300'" preserveAspectRatio="none" focusable="false">
                <path v-for="cable in cables" :key="cable.name" class="wire-shadow" :d="cable[direction]" />
                <path v-for="cable in cables" :key="cable.name" :class="cable.name" :d="cable[direction]" />
                <circle :cx="direction === 'across' ? 84 : 26" :cy="direction === 'across' ? 150 : 250" r="8"
                  fill="#211a35" stroke="#fee7a8" stroke-width="3" vector-effect="non-scaling-stroke" />
              </svg>
              <div class="signal-track">
                <span v-for="cable in signals" :key="lane + cable.name" class="pulse" :class="cable.name"></span>
              </div>
            </div>
          </div>
          <div class="provider-output" aria-hidden="true">
            <div :key="lightKey" class="output-socket"></div>
            <div class="output-badge">
              <img :src="signal" alt="" width="36" height="36"/>
              <strong>TikTools</strong>
            </div>
            <div :key="direction" class="output-meter"><i v-for="n in 7" :key="n"></i></div>
            <div class="output-vents"><i v-for="n in 5" :key="n"></i></div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.providers {
  position: relative; padding-block: clamp(48px, 6vw, 92px);
  background: var(--wall); color: var(--print);
}
.provider-layout {
  width: var(--page-width); margin-inline: auto; display: grid;
  grid-template-columns: minmax(0, .75fr) minmax(0, 1.25fr);
  gap: clamp(26px, 5vw, 80px); align-items: center;
}
.provider-copy { min-width: 0; }
.provider-copy h2 { font-size: clamp(38px, 4.8vw, 70px); }
.provider-copy p { margin-top: 16px; max-width: 38ch; font-size: clamp(16px, 1.35vw, 19px); line-height: 1.5; color: var(--print-soft); text-wrap: pretty; }
.provider-copy .providers-note { margin-top: 20px; font-size: 14px; }
.provider-console {
  position: relative; --ink-dark: #1d1a33; --cream: #fff1d8;
  --inset: clamp(9px, 1.5vw - 5px, 14px); --rivet: radial-gradient(circle at 45% 40%, #fff1b9 0 10%, #f1bd54 14% 30%, #966125 37% 43%, #066b63 46% 50%, transparent 53%);
  padding: clamp(19px, 2vw, 29px); border-radius: clamp(24px, 3.8vw, 48px);
  background:
    var(--rivet) var(--inset) var(--inset) / 18px 18px no-repeat,
    var(--rivet) right var(--inset) top var(--inset) / 18px 18px no-repeat,
    var(--rivet) left var(--inset) bottom var(--inset) / 18px 18px no-repeat,
    var(--rivet) right var(--inset) bottom var(--inset) / 18px 18px no-repeat,
    linear-gradient(162deg, #81efdb, #2ac9bc 40%, #0b9d91 83%);
  box-shadow: inset 0 2px 0 #d3fff6, inset 1px 0 #bcfffba1, inset 0 -5px #087b79, inset 0 -7px #65f3da75,
    0 6px #066964, 0 8px #054c51, 0 22px 21px -19px #19051a91;
}
.provider-deck {
  --gap: 13px; min-width: 0; display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(40px, .45fr) minmax(0, .9fr);
  align-items: stretch; padding: clamp(10px, 1.5vw, 20px); border-radius: 24px;
  background: radial-gradient(ellipse at 55% 50%, #493356, transparent 62%), linear-gradient(160deg, #342b49, #231d37);
  box-shadow: inset 0 3px 6px #090613, inset 0 -1px 1px #766487, 0 2px 2px #93e6df;
}
.provider-inputs { min-width: 0; display: grid; grid-auto-rows: 1fr; gap: var(--gap); margin: 0; padding: 0; list-style: none; }
.provider-inputs li { min-width: 0; display: flex; }
.provider-key {
  --port: #ff566d; min-width: 0; min-height: 82px; width: 100%; display: grid;
  grid-template-columns: 54px minmax(0, 1fr) 17px; align-items: center; gap: 10px; padding: 10px 9px;
  border-radius: 14px; color: var(--ink-dark); background: linear-gradient(170deg, #fffdf3, #f9ebd0 65%, #f1dab0);
  box-shadow: inset 0 2px 0 #fff, 0 4px 0 #b79864, 0 6px 8px #10091f90;
}
.provider-key.twitch { --port: #b88aff; }
.provider-key.expansion { --port: #b9a9c8; background: #f1e3cd; box-shadow: inset 0 0 0 2px #c4a97e, 0 4px 0 #a68b62, 0 6px 8px #10091f90; }
.provider-icon { position: relative; display: grid; place-items: center; border-radius: 11px; width: 54px; height: 54px; color: white; background: #17161f; box-shadow: inset 0 2px 4px #0006; }
.provider-icon::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none;
  box-shadow: inset 0 2px 1px #08041080, 0 1px 1px #fff;
  background: linear-gradient(155deg, #ffffff26, #ffffff08 44%, transparent 45%);
}
.provider-icon svg { width: 32px; height: 32px; }
.twitch .provider-icon { background: #723db9; }
.expansion .provider-icon { background: #332744; color: #fff1d8; }
.provider-label { min-width: 0; display: grid; gap: 4px; }
.provider-label strong { font-size: clamp(15px, 1.6vw, 21px); font-weight: 780; line-height: 1.08; overflow-wrap: anywhere; }
.provider-label > span { font-size: 13px; color: #49364a; line-height: 1.2; overflow-wrap: anywhere; }
.provider-jack { position: relative; width: 16px; height: 16px; border-radius: 50%; background: radial-gradient(circle at 33% 30%, #fffc 0 9%, var(--port) 21% 45%, #35153677 100%), var(--port); border: 3px solid #392b4a; box-shadow: 0 0 0 2px #bb9a67, inset 0 1px 1px #ffffff80; }
.expansion .provider-jack { background: #3c304d; border: 2px dashed #e2c292; box-shadow: none; }
.provider-key:is(:hover,:focus-visible) .provider-label strong { text-decoration: underline; text-underline-offset: 3px; }
.provider-key:active { box-shadow: inset 0 2px 0 #fff, 0 1px 0 #a68b62; }
.provider-key:focus-visible { outline: 3px solid #fff9ee; outline-offset: 4px; }
.provider-key:is(:hover,:focus-visible) .provider-jack { border-color: #4b355c; box-shadow: 0 0 0 2px #ffec9f; }
.provider-jack::after, .output-socket::after {
  content: ""; position: absolute; inset: -5px; border-radius: 50%; opacity: 0;
  background: radial-gradient(circle, #fffce4 0 18%, var(--port, #40f6df) 34%, transparent 69%);
}
.provider-key.expansion .provider-jack::after { content: none; }

/* Extend half a row gap at each end so the three SVG paths track the
   centers of the keys even when a translated label wraps. */
.patch-wires { position: relative; margin: calc(var(--gap) / -2) -7px; pointer-events: none; }
.patch-wires svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.patch-wires path { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 6; vector-effect: non-scaling-stroke; }
.patch-wires .wire-shadow { stroke: #120c23; stroke-width: 12px; }
.patch-wires path.tiktok { stroke: #ff5574; }
.patch-wires path.twitch { stroke: #bc8fff; }
.patch-wires .sdk { stroke: #aa96ba; stroke-dasharray: 5 7; }
.patch-route, .signal-track, .pulse { position: absolute; inset: 0; }
.signal-track { overflow: clip; overflow-clip-margin: 6px; }
.pulse { opacity: 0; animation-duration: 4.8s; animation-timing-function: linear; animation-iteration-count: infinite; }
.pulse::before {
  content: ""; position: absolute; left: -4px; top: -4px; width: 8px; height: 8px; border-radius: 50%;
  background: #fffce6; box-shadow: 0 0 3px 1px #fff9dc, 0 0 9px 3px #ffdb83aa;
}
[data-lane="tiktok"] .patch-wires path.tiktok { stroke: #ff8f9b; }
[data-lane="twitch"] .patch-wires path.twitch { stroke: #d4bbff; }
[data-lane="sdk"] .patch-wires .sdk { stroke: #f7daff; }

.provider-output { min-width: 0; position: relative; display: grid; align-content: center; gap: 16px; padding: 17px 10px; border-radius: 18px; background: linear-gradient(155deg, #fff0cb, #f5d49c); box-shadow: inset 0 2px #fffefa, inset 0 -3px #e1b474, 0 4px #9d764a, 0 7px 8px #10091f80; }
.output-socket { position: absolute; width: 18px; height: 18px; top: calc(50% - 9px); left: -8px; border-radius: 50%; background: #251c35; border: 4px solid #e2b95e; box-shadow: 0 0 0 2px #392b4a; }
.output-badge { display: grid; justify-items: center; gap: 8px; padding: 14px 4px; border-radius: 12px; color: #fff7e7;
  background: linear-gradient(149deg, #ffffff12 36%, transparent 36.5% 42%, #ffffff08 42.5% 46%, transparent 46.5%), linear-gradient(165deg, #302c4d, #1d1a33 82%);
  box-shadow: inset 0 3px 5px #090515, inset 0 0 0 2px #151029, 0 2px 1px #fff7d7; }
.output-badge img { width: 40px; height: 40px; }
.output-badge strong { font-size: clamp(14px, 1.5vw, 21px); font-weight: 780; }
.output-meter { display: flex; justify-content: center; gap: 3px; align-items: end; height: 25px; padding: 4px; border-radius: 7px; background: #2b203f; box-shadow: inset 0 2px 3px #0c0616, 0 1px #fff; }
.output-meter i { width: 9%; height: 42%; border-radius: 2px; background: #27cebd; transform-origin: bottom; }
.output-meter i:nth-child(2n) { height: 65%; }
.output-meter i:nth-child(3n) { height: 95%; background: #fb5573; }
.output-meter i:nth-child(4) { height: 78%; }
.output-meter i:nth-child(5) { height: 55%; }
.output-vents { display: flex; justify-content: center; gap: 6px; }
.output-vents i { width: 5px; height: 18px; border-radius: 8px; background: #825c32; box-shadow: inset 0 2px 3px #493323; }
/* The sending jack, travelling highlight and receiving meter use a
   shared clock. Removing data-running cancels the whole animation. */
[data-running] .provider-key, [data-running] .provider-icon svg { transition: transform .18s ease-out; }
[data-running] .provider-key:is(:hover,:focus-visible) { transform: translateY(-2px); }
[data-running] .provider-key:active { transform: translateY(3px); }
[data-running] .provider-key:is(:hover,:focus-visible) svg { transform: rotate(-7deg) scale(1.06); }
[data-running] .expansion:is(:hover,:focus-visible) svg { transform: rotate(45deg); }
[data-running]:not([data-lane]) .provider-jack::after { animation: light 4.8s ease-out infinite; }
[data-running] .across .pulse.tiktok { animation-name: across-tiktok; }
[data-running] .across .pulse.twitch { animation-name: across-twitch; }
[data-running] .down .pulse.tiktok { animation-name: down-tiktok; }
[data-running] .down .pulse.twitch { animation-name: down-twitch; }
[data-running][data-lane] .pulse { animation-duration: 1.8s; }
[data-running]:not([data-lane]) .twitch .provider-jack::after,
[data-running]:not([data-lane]) .pulse.twitch { animation-delay: 2.4s; }
[data-running]:not([data-lane]) .output-socket::after { animation: light 2.4s .88s ease-out infinite; }
[data-running]:not([data-lane]) .output-meter i { animation: receive 2.4s ease-out calc(.88s + var(--lag, 0ms)) infinite; }
.output-meter i:nth-child(even) { --lag: 42ms; }
.output-meter i:nth-child(3n) { --lag: 84ms; }
[data-running][data-lane="tiktok"] .tiktok .provider-jack::after,
[data-running][data-lane="twitch"] .twitch .provider-jack::after { animation: light 1.8s ease-out infinite; }
[data-running]:is([data-lane="tiktok"], [data-lane="twitch"]) .output-socket::after { animation: light 1.8s .32s ease-out infinite; }
[data-running][data-lane="tiktok"] .output-meter i { animation: meter-response-tiktok 1.8s ease-out calc(.32s + var(--lag, 0ms)) infinite; }
[data-running][data-lane="twitch"] .output-meter i { animation: meter-response-twitch 1.8s ease-out calc(.32s + var(--lag, 0ms)) infinite; }
/* Translate a light over the fixed SVG instead of repainting its stroke.
   Positions are percentages of the corresponding viewBox. */
@keyframes across-tiktok {
  0% { transform: translate(0,16.67%); opacity: 0; }
  2% { transform: translate(18.3%,16.67%); opacity: 1; }
  4% { transform: translate(32%,18.8%); }
  6% { transform: translate(36.67%,25.33%); }
  11% { transform: translate(36.67%,40.67%); }
  13.5% { transform: translate(43.33%,47.67%); }
  16% { transform: translate(63.33%,50%); }
  19% { opacity: 1; }
  22%,100% { transform: translate(100%,50%); opacity: 0; }
}
@keyframes across-twitch {
  0% { transform: translateY(50%); opacity: 0; }
  3%, 18% { opacity: 1; }
  22%,100% { transform: translate(100%,50%); opacity: 0; }
}
@keyframes down-tiktok {
  0% { transform: translate(0,16.67%); opacity: 0; }
  1.5% { transform: translate(51%,18%); opacity: 1; }
  3% { transform: translate(59.09%,22.33%); }
  19% { opacity: 1; }
  22%,100% { transform: translate(59.09%,105.33%); opacity: 0; }
}
@keyframes down-twitch {
  0% { transform: translate(0,50%); opacity: 0; }
  2.5% { transform: translate(51%,51.33%); opacity: 1; }
  4.5% { transform: translate(59.09%,55.67%); }
  19% { opacity: 1; }
  22%,100% { transform: translate(59.09%,105.33%); opacity: 0; }
}
@keyframes light {
  0% { transform: scale(.6); opacity: 0; }
  4% { transform: scale(1.1); opacity: 1; }
  14%,100% { transform: scale(1.35); opacity: 0; }
}
@keyframes receive {
  0%, 30%, 100% { transform: scaleY(1); }
  5% { transform: scaleY(.54); }
  12% { transform: scaleY(1.22); }
  21% { transform: scaleY(.78); }
}
@keyframes meter-response-tiktok {
  0%, 44%, 100% { transform: scaleY(1); }
  7% { transform: scaleY(.38); }
  15% { transform: scaleY(1.23); }
  25% { transform: scaleY(.6); }
  33% { transform: scaleY(1.16); }
}
@keyframes meter-response-twitch {
  0%, 40%, 100% { transform: scaleY(1); }
  8% { transform: scaleY(1.22); }
  18% { transform: scaleY(.44); }
  27% { transform: scaleY(1.12); }
}
@media (max-width: 1000px) { .provider-layout { grid-template-columns: minmax(0, 1fr); gap: 28px; } .provider-copy p { max-width: 58ch; } .provider-console { width: min(100%, 740px); margin-inline: auto; } }
@media (max-width: 560px) {
  .provider-console { --inset: 6px; }
  .provider-deck { --gap: 10px; grid-template-columns: minmax(0, 1fr) 38px; row-gap: 12px; padding: 12px; border-radius: 18px; }
  .provider-key { min-height: 65px; grid-template-columns: 44px minmax(0, 1fr) 15px; gap: 10px; padding: 8px; }
  .provider-icon { width: 44px; height: 44px; }
  .provider-icon svg { width: 26px; height: 26px; }
  .patch-wires { margin-inline: -6px 0; }
  .provider-output { grid-column: 1 / -1; padding: 10px; grid-template-columns: minmax(0, 1fr) 45%; align-items: center; gap: 6px; }
  .output-badge { grid-row: span 2; grid-template-columns: 28px minmax(0, 1fr); align-items: center; padding: 8px 6px; gap: 4px; }
  .output-badge img { width: 28px; height: 28px; }
  .output-socket { left: auto; right: 9px; top: -8px; }
  .output-meter { height: 20px; }
  .output-vents i { height: 9px; }
}
@media (max-width: 400px) {
  .provider-console { --inset: 5px; padding: 16px; }
  .provider-deck { padding: 10px; }
  .provider-key { grid-template-columns: 36px minmax(0, 1fr) 16px; gap: 6px; padding: 8px 6px; }
  .provider-icon { width: 36px; height: 36px; }
  .provider-label strong { font-size: 14px; }
  .provider-label > span { font-size: 12px; }
  .output-badge { padding-inline: 4px; grid-template-columns: 22px minmax(0, 1fr); }
  .output-badge img { width: 22px; height: 22px; }
}
@media (forced-colors: active) {
  .providers, .provider-console, .provider-deck, .provider-key, .provider-output, .output-badge { color: CanvasText; background: Canvas; box-shadow: none; border: 1px solid CanvasText; }
  .provider-copy p, .provider-label > span { color: CanvasText; }
  .provider-key:focus-visible { outline-color: Highlight; }
  .provider-icon, .provider-jack, .patch-wires, .output-meter, .output-vents { forced-color-adjust: auto; }
  .provider-icon { color: ButtonText; background: ButtonFace; border: 1px solid ButtonText; }
  .provider-icon svg { forced-color-adjust: none; background: #1d1a33; color: white; border-radius: 5px; }
}
</style>
