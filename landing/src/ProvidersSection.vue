<script setup lang="ts">
import * as sound from './stage/sounds.ts';
import signal from '../../design/signal.svg';
import type { DocLocale } from '../../docs/locales.ts';
import { providerContent, providers } from './providers-content.ts';
defineProps<{ locale: DocLocale }>();
</script>

<template>
  <section class="providers" id="providers" aria-labelledby="providers-title">
    <div class="provider-layout">
      <div class="provider-copy">
        <h2 id="providers-title">{{ providerContent[locale].title }}</h2>
        <p>{{ providerContent[locale].lead }}</p>
        <p class="providers-note">{{ providerContent[locale].note }}</p>
      </div>
      <div class="provider-console">
        <div class="provider-deck">
          <ul class="provider-inputs">
            <li>
              <a class="provider-key tiktok" :href="providers.tiktok" @click="sound.effect(sound.cable)">
                <span class="provider-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" focusable="false">
                    <path d="M25 9h7c0 7 3 10 10 11v7c-4 0-8-2-10-4v13a12 12 0 1 1-12-12v7a5 5 0 1 0 5 5Z" fill="#25f4ee" transform="translate(-2 1)"/>
                    <path d="M25 9h7c0 7 3 10 10 11v7c-4 0-8-2-10-4v13a12 12 0 1 1-12-12v7a5 5 0 1 0 5 5Z" fill="#fe2c55" transform="translate(2 -1)"/>
                    <path d="M25 9h7c0 7 3 10 10 11v7c-4 0-8-2-10-4v13a12 12 0 1 1-12-12v7a5 5 0 1 0 5 5Z" fill="white"/>
                  </svg>
                </span>
                <span class="provider-label"><strong>TikTok LIVE</strong><span>{{ providerContent[locale].initial }}</span></span>
                <span class="provider-jack" aria-hidden="true"></span>
              </a>
            </li>
            <li>
              <a class="provider-key twitch" :href="providers.twitch" @click="sound.effect(sound.cable)">
                <span class="provider-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" focusable="false"><path fill="white" d="M9 5h34v25L31 42H22l-6 6v-6H9V5Zm5 5v22h7v7l7-7h8l2-3V10H14Z"/><path d="M23 15h4v11h-4zm10 0h4v11h-4z" fill="white"/></svg>
                </span>
                <span class="provider-label"><strong>Twitch</strong><span>{{ providerContent[locale].available }}</span></span>
                <span class="provider-jack" aria-hidden="true"></span>
              </a>
            </li>
            <li>
              <a class="provider-key expansion" :href="providers.sdk" @click="sound.effect(sound.cable)">
                <span class="provider-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" focusable="false"><circle cx="24" cy="24" r="17" stroke="currentColor" stroke-width="3" stroke-dasharray="5 5"/><path d="M24 15v18M15 24h18" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg></span>
                <span class="provider-label"><strong>Provider SDK</strong><span>{{ providerContent[locale].sdk }}</span></span>
                <span class="provider-jack" aria-hidden="true"></span>
              </a>
            </li>
          </ul>
          <div class="patch-wires" aria-hidden="true">
            <svg viewBox="0 0 120 300" preserveAspectRatio="none" focusable="false">
              <path class="wire-shadow" d="M0 50H22Q44 50 44 76V122Q44 150 76 150H120 M0 150H120 M0 250H22Q60 250 60 228V178Q60 150 88 150H120"/>
              <path class="wire-coral" d="M0 50H22Q44 50 44 76V122Q44 150 76 150H120"/>
              <path class="wire-violet" d="M0 150H120"/>
              <path class="wire-expand" d="M0 250H22Q60 250 60 228V178Q60 150 88 150H120"/>
              <circle cx="96" cy="150" r="10" fill="#211a35" stroke="#fee7a8" stroke-width="4"/>
            </svg>
          </div>
          <div class="provider-output" aria-hidden="true">
            <div class="output-socket"></div>
            <div class="output-badge">
              <img :src="signal" alt="" width="36" height="36"/>
              <strong>TikTools</strong>
            </div>
            <div class="output-meter"><i v-for="n in 7" :key="n"></i></div>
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
  --rivet: radial-gradient(circle, #fff1b9 0 12%, #d7a63e 15% 35%, #795922 42% 49%, transparent 52%);
  padding: clamp(19px, 2vw, 29px); border-radius: clamp(24px, 3.8vw, 48px);
  background:
    var(--rivet) 12px 12px / 18px 18px no-repeat,
    var(--rivet) right 12px top 12px / 18px 18px no-repeat,
    var(--rivet) left 12px bottom 12px / 18px 18px no-repeat,
    var(--rivet) right 12px bottom 12px / 18px 18px no-repeat,
    linear-gradient(160deg, #72e5d6, #20bdb3 38%, #088e86 85%);
  box-shadow: inset 0 2px 0 #c6fff4, inset 0 -5px 0 #087b79, 0 7px 0 #076a68, 0 14px 18px -16px #4a1229a0;
}
.provider-deck {
  min-width: 0; display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(40px, .45fr) minmax(0, .9fr);
  align-items: stretch; padding: clamp(10px, 1.5vw, 20px); border-radius: 24px;
  background: linear-gradient(160deg, #342b49, #231d37);
  box-shadow: inset 0 3px 6px #090613, inset 0 -1px 1px #766487, 0 2px 2px #93e6df;
}
.provider-inputs { min-width: 0; display: grid; gap: 13px; margin: 0; padding: 0; list-style: none; }
.provider-inputs li { min-width: 0; display: flex; }
.provider-key {
  --port: #ff566d; min-width: 0; min-height: 82px; width: 100%; display: grid;
  grid-template-columns: 54px minmax(0, 1fr) 17px; align-items: center; gap: 10px; padding: 10px 9px;
  border-radius: 14px; color: var(--ink-dark); background: linear-gradient(170deg, #fff8e9, #efdbb5);
  box-shadow: inset 0 2px 0 #fff, 0 4px 0 #b79864, 0 6px 8px #10091f90;
  transition: translate .18s cubic-bezier(.2,.75,.25,1), box-shadow .18s, background .18s;
}
.provider-key.twitch { --port: #b88aff; }
.provider-key.expansion { --port: #b9a9c8; background: #f1e3cd; box-shadow: inset 0 0 0 2px #c4a97e, 0 4px 0 #a68b62, 0 6px 8px #10091f90; }
.provider-icon { display: grid; place-items: center; border-radius: 11px; width: 54px; height: 54px; color: white; background: #17161f; box-shadow: inset 0 2px 4px #0006; }
.provider-icon svg { width: 32px; height: 32px; }
.twitch .provider-icon { background: #723db9; }
.expansion .provider-icon { background: #332744; color: #fff1d8; }
.provider-label { min-width: 0; display: grid; gap: 4px; }
.provider-label strong { font-size: clamp(15px, 1.6vw, 21px); font-weight: 780; line-height: 1.08; overflow-wrap: anywhere; }
.provider-label > span { font-size: 13px; color: #49364a; line-height: 1.2; overflow-wrap: anywhere; }
.provider-jack { width: 16px; height: 16px; border-radius: 50%; background: var(--port); border: 3px solid #392b4a; box-shadow: 0 0 0 2px #bb9a67, inset 0 1px 1px #ffffff80; }
.expansion .provider-jack { background: #3c304d; border: 2px dashed #e2c292; box-shadow: none; }
/* The three original keys are the only interactive surfaces. The lights
   follow the focused/hovered key; they are decorative, not live status. */
.provider-key:is(:hover,:focus-visible) { translate: 0 -2px; box-shadow: inset 0 2px 0 #fff, 0 6px 0 #b79864, 0 8px 9px #10091f75; }
.provider-key:is(:hover,:focus-visible) .provider-label strong { text-decoration: underline; text-underline-offset: 3px; }
.provider-key:active { translate: 0 3px; box-shadow: inset 0 2px 0 #fff, 0 1px 0 #a68b62; }
.provider-key:is(:hover,:focus-visible) .provider-jack { box-shadow:0 0 0 2px #bb9a67, 0 0 10px var(--port), inset 0 1px 1px #ffffff80; }
.provider-key.expansion:is(:hover,:focus-visible) .provider-jack { box-shadow:none; border-color:#fff1d8; }
.provider-key:focus-visible { outline: 3px solid #fff9ee; outline-offset: 4px; }
.patch-wires { display: grid; place-items: center; margin-inline: -6px; pointer-events: none; }
.patch-wires svg { width: 100%; height: 100%; min-height: 260px; overflow: visible; }
.patch-wires path { transition:stroke .2s, stroke-width .2s; fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 6; vector-effect: non-scaling-stroke; }
.patch-wires .wire-shadow { stroke: #090614; stroke-width: 12; }
.wire-coral { stroke: #fa5270; }
.wire-violet { stroke: #bc8fff; }
.wire-expand { stroke: #aa96ba; stroke-dasharray: 5 7; }
.provider-console:has(.tiktok:is(:hover,:focus-visible)) .wire-coral { stroke:#ff97a7; stroke-width:8; }
.provider-console:has(.twitch:is(:hover,:focus-visible)) .wire-violet { stroke:#e3c7ff; stroke-width:8; }
.provider-console:has(.expansion:is(:hover,:focus-visible)) .wire-expand { stroke:#ead9ff; }
.provider-console:has(.provider-key:is(:hover,:focus-visible)) .output-socket { border-color:#fff1b9; }
.provider-console:has(.tiktok:is(:hover,:focus-visible)) .output-meter i {
  animation: meter-response-tiktok 650ms cubic-bezier(.2,.75,.25,1) var(--meter-delay,0ms) both;
}
/* Focus takes priority over a lingering mouse hover on the other key. */
.provider-console:has(.twitch:hover):not(:has(.tiktok:focus-visible)) .output-meter i,
.provider-console:has(.twitch:focus-visible) .output-meter i {
  animation: meter-response-twitch 650ms cubic-bezier(.2,.75,.25,1) var(--meter-delay,0ms) both;
}
.output-meter i:nth-child(2n) { --meter-delay:35ms; }
.output-meter i:nth-child(3n) { --meter-delay:70ms; }
@keyframes meter-response-tiktok { 0%,100% { transform:scaleY(1); } 42% { transform:scaleY(.45); } 68% { transform:scaleY(1.15); } }
@keyframes meter-response-twitch { 0%,100% { transform:scaleY(1); } 42% { transform:scaleY(.45); } 68% { transform:scaleY(1.15); } }
.provider-output { min-width: 0; position: relative; display: grid; align-content: center; gap: 16px; padding: 17px 10px; border-radius: 18px; background: linear-gradient(165deg, #ffe8bd 0%, #f5d49c 100%); box-shadow: inset 0 2px 0 #fff, 0 4px 0 #a7864d; }
.output-socket { position: absolute; width: 18px; height: 18px; top: calc(50% - 9px); left: -8px; border-radius: 50%; background: #251c35; border: 4px solid #e2b95e; box-shadow: 0 0 0 2px #392b4a; }
.output-badge { display: grid; justify-items: center; gap: 8px; padding: 14px 4px; border-radius: 12px; color: #fff7e7; background: #1d1a33; box-shadow: inset 0 2px 3px #090515, 0 1px 0 #fff7d7; }
.output-badge img { width: 40px; height: 40px; }
.output-badge strong { font-size: clamp(14px, 1.5vw, 21px); font-weight: 780; }
.output-meter { display: flex; justify-content: center; gap: 3px; align-items: end; height: 25px; padding: 4px; border-radius: 7px; background: #2b203f; }
.output-meter i { width: 9%; height: 36%; border-radius: 3px; background: #14b9b0; transform-origin:bottom; }
.output-meter i:nth-child(2n) { height: 65%; }
.output-meter i:nth-child(3n) { height: 95%; background: #fb5573; }
.output-vents { display: flex; justify-content: center; gap: 6px; }
.output-vents i { width: 5px; height: 18px; border-radius: 8px; background: #825c32; box-shadow: inset 0 2px 3px #493323; }
@media (max-width: 1000px) { .provider-layout { grid-template-columns: minmax(0, 1fr); gap: 28px; } .provider-copy p { max-width: 58ch; } .provider-console { width: min(100%, 740px); margin-inline: auto; } }
@media (max-width: 560px) {
  .provider-deck { grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 12px; border-radius: 18px; }
  .provider-inputs { gap: 10px; }
  .provider-key { min-height: 65px; grid-template-columns: 44px minmax(0, 1fr) 15px; gap: 10px; padding: 8px; }
  .provider-icon { width: 44px; height: 44px; }
  .provider-icon svg { width: 26px; height: 26px; }
  .patch-wires { display: none; }
  .provider-output { padding: 10px; grid-template-columns: minmax(0, 1fr) 45%; align-items: center; gap: 6px; }
  .output-badge { grid-row: span 2; grid-template-columns: 28px minmax(0, 1fr); align-items: center; padding: 8px 6px; gap: 4px; }
  .output-badge img { width: 28px; height: 28px; }
  .provider-key:is(:hover,:focus-visible) { translate:0; }
  .output-socket { display: none; }
  .output-meter { height: 20px; }
  .output-vents i { height: 9px; }
}
html[data-landing-motion="off"] .provider-key, html[data-landing-motion="off"] .patch-wires path { transition:none; }
html[data-landing-motion="off"] .provider-key:is(:hover,:focus-visible,:active) { translate:none; }
html[data-landing-motion="off"] .provider-console .output-meter i { animation:none !important; }
@media (forced-colors: active) {
  .providers, .provider-console, .provider-deck, .provider-key, .provider-output, .output-badge { color: CanvasText; background: Canvas; box-shadow: none; border: 1px solid CanvasText; }
  .provider-copy p, .provider-label > span { color: CanvasText; }
  .provider-key:focus-visible { outline-color: Highlight; }
  .provider-icon, .provider-jack, .patch-wires, .output-meter, .output-vents { forced-color-adjust: auto; }
  .provider-icon { color: ButtonText; background: ButtonFace; border: 1px solid ButtonText; }
  .provider-icon svg { forced-color-adjust: none; background: #1d1a33; color: white; border-radius: 5px; }
}
</style>
