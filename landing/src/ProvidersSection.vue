<script setup lang="ts">
import { ref } from 'vue';
import signal from '../../design/signal.svg';
import type { DocLocale } from '../../docs/locales.ts';
import { providerContent, providers } from './providers-content.ts';
defineProps<{ locale: DocLocale }>();
type Provider = 'tiktok' | 'twitch';
const selected = ref<Provider | null>(null);
const count = ref(0);
function sample(provider: Provider) {
  selected.value = provider;
  count.value += 1;
}
</script>

<template>
  <section class="providers" id="providers" aria-labelledby="providers-title">
    <div class="provider-layout">
      <div class="provider-copy">
        <h2 id="providers-title">{{ providerContent[locale].title }}</h2>
        <p>{{ providerContent[locale].lead }}</p>
        <p class="providers-note">{{ providerContent[locale].note }}</p>
      </div>
      <div class="provider-console" :data-active-provider="selected">
        <div class="provider-deck">
          <ul class="provider-inputs">
            <li class="provider-port">
              <a class="provider-key tiktok" :href="providers.tiktok">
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
              <button type="button" class="provider-test tiktok" :title="providerContent[locale].sample" :aria-label="providerContent[locale].sample + ' · TikTok LIVE'" @click="sample('tiktok')">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14l11-7z" fill="currentColor"/></svg>
              </button>
            </li>
            <li class="provider-port">
              <a class="provider-key twitch" :href="providers.twitch">
                <span class="provider-icon" aria-hidden="true">
                  <svg viewBox="0 0 48 48" focusable="false"><path fill="white" d="M9 5h34v25L31 42H22l-6 6v-6H9V5Zm5 5v22h7v7l7-7h8l2-3V10H14Z"/><path d="M23 15h4v11h-4zm10 0h4v11h-4z" fill="white"/></svg>
                </span>
                <span class="provider-label"><strong>Twitch</strong><span>{{ providerContent[locale].available }}</span></span>
                <span class="provider-jack" aria-hidden="true"></span>
              </a>
              <button type="button" class="provider-test twitch" :title="providerContent[locale].sample" :aria-label="providerContent[locale].sample + ' · Twitch'" @click="sample('twitch')">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14l11-7z" fill="currentColor"/></svg>
              </button>
            </li>
            <li>
              <a class="provider-key expansion" :href="providers.sdk">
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
        <div class="signal-tray">
          <div class="signal-header"><span>{{ providerContent[locale].preview }}</span><output class="signal-counter" aria-hidden="true">{{ String(count).padStart(2, '0') }}</output></div>
          <div class="signal-chain" aria-hidden="true">
            <span :class="{ 'signal-lit': selected }">{{ providerContent[locale].chat }}</span><i>→</i>
            <span :class="{ 'signal-lit': selected }">{{ providerContent[locale].rule }}</span><i>→</i>
            <span :class="{ 'signal-lit': selected }">{{ providerContent[locale].points }}</span>
          </div>
          <p class="signal-status" role="status">{{ selected ? (selected === 'tiktok' ? 'TikTok LIVE' : 'Twitch') + ' · ' + providerContent[locale].received + ' (' + count + ')' : providerContent[locale].waiting }}</p>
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
    linear-gradient(155deg, #49d8ce, #12b7b3 42%, #07827f);
  box-shadow: inset 0 3px 2px #b5fff4, inset 0 -6px 0 #087b79, 0 8px 0 #076a68, 0 23px 30px -17px #4a12299e;
}
.provider-deck {
  min-width: 0; display: grid; grid-template-columns: minmax(0, 1.65fr) minmax(30px, .35fr) minmax(0, .85fr);
  align-items: stretch; padding: clamp(10px, 1.5vw, 20px); border-radius: 24px;
  background: linear-gradient(160deg, #352849, #1d1a33);
  box-shadow: inset 0 3px 6px #090613, inset 0 -1px 1px #766487, 0 2px 2px #93e6df;
}
.provider-inputs { min-width: 0; display: grid; gap: 13px; margin: 0; padding: 0; list-style: none; }
.provider-inputs li { min-width: 0; display: flex; }
.provider-key {
  --port: #ff566d; min-width: 0; min-height: 82px; width: 100%; display: grid;
  grid-template-columns: 54px minmax(0, 1fr) 17px; align-items: center; gap: 10px; padding: 10px 9px;
  border-radius: 14px; color: var(--ink-dark); background: linear-gradient(170deg, #fff8e9, #efdbb5);
  box-shadow: inset 0 2px 0 #fff, 0 4px 0 #b79864, 0 6px 8px #10091f90;
  transition: translate .15s, box-shadow .15s;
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
.provider-port { gap:6px; }
.provider-port .provider-key { flex:1; width:auto; }
.provider-test { display:grid; place-items:center; flex:none; width:44px; min-height:44px; align-self:center; border-radius:12px; color:#fff8e9; background:#ad3150; box-shadow:inset 0 2px 0 #ffffff3d, 0 4px 0 #641c35; }
.provider-test.twitch { background:#6b40a3; box-shadow:inset 0 2px 0 #ffffff3d, 0 4px 0 #38245c; }
.provider-test svg { width:22px; height:22px; }
.provider-test:active { translate:0 3px; box-shadow:none; }
.provider-test:focus-visible { outline:3px solid #fff9ee; outline-offset:3px; }
.signal-tray { margin-top:16px; padding:12px; border-radius:16px; background:#251d38; color:#fff3d9; box-shadow:inset 0 2px 4px #090613; }
.signal-header { display:flex; align-items:center; justify-content:space-between; gap:8px; text-transform:uppercase; font-size:11px; font-weight:750; letter-spacing:.06em; }
.signal-counter { font:700 16px ui-monospace,monospace; color:#8df0db; }
.signal-chain { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr); align-items:center; gap:5px; margin-block:10px; }
.signal-chain span { background:#483957; color:#fff3d9; border:1px solid #796589; border-radius:8px; font-size:12px; font-weight:700; padding:8px 4px; text-align:center; overflow-wrap:anywhere; }
.signal-chain i { font-style:normal; color:#c4b5d4; }
.signal-chain .signal-lit { background:#bcf3d9; border-color:#bcf3d9; color:#183d36; }
.signal-status { min-height:1.5em; font-size:12px; color:#e8d9f4; overflow-wrap:anywhere; }
.provider-console[data-active-provider="tiktok"] .wire-coral,
.provider-console[data-active-provider="twitch"] .wire-violet { stroke:#fff6dc; stroke-width:9; }
.provider-console[data-active-provider] .output-meter i { background:#a9f6d7; }
.provider-key:hover { translate: 0 -2px; }
.provider-key:hover .provider-label strong { text-decoration: underline; text-underline-offset: 3px; }
.provider-key:focus-visible { outline: 3px solid #fff9ee; outline-offset: 4px; }
.patch-wires { display: grid; place-items: center; margin-inline: 0 -6px; pointer-events: none; }
.patch-wires svg { width: 100%; height: 100%; min-height: 260px; overflow: visible; }
.patch-wires path { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 6; vector-effect: non-scaling-stroke; }
.patch-wires .wire-shadow { stroke: #090614; stroke-width: 12; }
.wire-coral { stroke: #fa5270; }
.wire-violet { stroke: #bc8fff; }
.wire-expand { stroke: #aa96ba; stroke-dasharray: 5 7; }
.provider-output { min-width: 0; position: relative; display: grid; align-content: center; gap: 16px; padding: 17px 10px; border-radius: 18px; background: linear-gradient(165deg, #ffe8bd 0%, #f5d49c 100%); box-shadow: inset 0 2px 0 #fff, 0 4px 0 #a7864d; }
.output-socket { position: absolute; width: 18px; height: 18px; top: calc(50% - 9px); left: -8px; border-radius: 50%; background: #251c35; border: 4px solid #e2b95e; box-shadow: 0 0 0 2px #392b4a; }
.output-badge { display: grid; justify-items: center; gap: 8px; padding: 14px 4px; border-radius: 12px; color: #fff7e7; background: #1d1a33; box-shadow: inset 0 2px 3px #090515, 0 1px 0 #fff7d7; }
.output-badge img { width: 40px; height: 40px; }
.output-badge strong { font-size: clamp(14px, 1.5vw, 21px); font-weight: 780; }
.output-meter { display: flex; justify-content: center; gap: 3px; align-items: end; height: 25px; padding: 4px; border-radius: 7px; background: #2b203f; }
.output-meter i { width: 9%; height: 36%; border-radius: 3px; background: #14b9b0; }
.output-meter i:nth-child(2n) { height: 65%; }
.output-meter i:nth-child(3n) { height: 95%; background: #fb5573; }
.output-vents { display: flex; justify-content: center; gap: 6px; }
.output-vents i { width: 5px; height: 18px; border-radius: 8px; background: #825c32; box-shadow: inset 0 2px 3px #493323; }
@media (max-width: 1000px) { .provider-layout { grid-template-columns: minmax(0, 1fr); gap: 28px; } .provider-copy p { max-width: 58ch; } .provider-console { width: min(100%, 740px); margin-inline: auto; } }
@media (max-width: 560px) {
  .provider-deck { grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 12px; border-radius: 18px; }
  .provider-inputs { gap: 10px; }
  .provider-key { min-height: 65px; grid-template-columns: 38px minmax(0, 1fr) 13px; gap: 6px; padding: 6px; }
  .provider-icon { width: 38px; height: 38px; }
  .provider-icon svg { width: 26px; height: 26px; }
  .patch-wires { display: none; }
  .provider-output { padding: 10px; grid-template-columns: minmax(0, 1fr) 45%; align-items: center; gap: 6px; }
  .output-badge { grid-row: span 2; grid-template-columns: 28px minmax(0, 1fr); align-items: center; padding: 8px 6px; gap: 4px; }
  .output-badge img { width: 28px; height: 28px; }
  .output-socket { display: none; }
  .output-meter { height: 20px; }
  .output-vents i { height: 9px; }
}
@media (prefers-reduced-motion: reduce) { .provider-key { transition: none; } .provider-port { gap:6px; }
.provider-port .provider-key { flex:1; width:auto; }
.provider-test { display:grid; place-items:center; flex:none; width:44px; min-height:44px; align-self:center; border-radius:12px; color:#fff8e9; background:#ad3150; box-shadow:inset 0 2px 0 #ffffff3d, 0 4px 0 #641c35; }
.provider-test.twitch { background:#6b40a3; box-shadow:inset 0 2px 0 #ffffff3d, 0 4px 0 #38245c; }
.provider-test svg { width:22px; height:22px; }
.provider-test:active { translate:0 3px; box-shadow:none; }
.provider-test:focus-visible { outline:3px solid #fff9ee; outline-offset:3px; }
.signal-tray { margin-top:16px; padding:12px; border-radius:16px; background:#251d38; color:#fff3d9; box-shadow:inset 0 2px 4px #090613; }
.signal-header { display:flex; align-items:center; justify-content:space-between; gap:8px; text-transform:uppercase; font-size:11px; font-weight:750; letter-spacing:.06em; }
.signal-counter { font:700 16px ui-monospace,monospace; color:#8df0db; }
.signal-chain { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) auto minmax(0,1fr); align-items:center; gap:5px; margin-block:10px; }
.signal-chain span { background:#483957; color:#fff3d9; border:1px solid #796589; border-radius:8px; font-size:12px; font-weight:700; padding:8px 4px; text-align:center; overflow-wrap:anywhere; }
.signal-chain i { font-style:normal; color:#c4b5d4; }
.signal-chain .signal-lit { background:#bcf3d9; border-color:#bcf3d9; color:#183d36; }
.signal-status { min-height:1.5em; font-size:12px; color:#e8d9f4; overflow-wrap:anywhere; }
.provider-console[data-active-provider="tiktok"] .wire-coral,
.provider-console[data-active-provider="twitch"] .wire-violet { stroke:#fff6dc; stroke-width:9; }
.provider-console[data-active-provider] .output-meter i { background:#a9f6d7; }
.provider-key:hover { translate: none; } }
@media (forced-colors: active) {
  .providers, .provider-console, .provider-deck, .provider-key, .provider-output, .output-badge, .signal-tray, .signal-chain span, .provider-test { color: CanvasText; background: Canvas; box-shadow: none; border: 1px solid CanvasText; }
  .provider-copy p, .provider-label > span, .signal-status, .signal-counter { color: CanvasText; }
  .provider-key:focus-visible { outline-color: Highlight; }
  .provider-icon, .provider-jack, .patch-wires, .output-meter, .output-vents { forced-color-adjust: auto; }
  .provider-icon { color: ButtonText; background: ButtonFace; border: 1px solid ButtonText; }
  .provider-icon svg { forced-color-adjust: none; background: #1d1a33; color: white; border-radius: 5px; }
}
</style>
