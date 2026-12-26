<script setup lang="ts">
import type { AlertKind } from './content.ts';
import { giftPictures } from './gift-pictures.ts';

defineProps<{ kind: AlertKind; name: string; message: string; count: number }>();
</script>

<template>
  <span class="stream-alert" :data-kind="kind">
    <span class="alert-icon" aria-hidden="true">
      <img :src="giftPictures[kind]" alt="" width="256" height="256" />
    </span>
    <span class="alert-copy">
      <b dir="auto">{{ name }}</b>
      <span dir="auto">{{ message }}</span>
    </span>
    <strong v-if="kind === 'gift'" :key="count" :class="{ large: count >= 1000 }">×{{ count }}</strong>
  </span>
</template>

<style scoped>
.stream-alert {
  --spark: #ffe08b;
  position: relative; display: inline-flex; align-items: center; gap: .8em;
  box-sizing: border-box; max-width: 100%; padding: .75em 1.25em .75em .8em;
  border: 1px solid #ffffff36; border-radius: 3.4em; color: #fff;
  background: linear-gradient(112deg, #3c2949, #171729 52%, #36253b);
  box-shadow: inset 0 1px 1px #ffffff36, 0 14px 32px -10px #100b3659, 0 3px 6px -2px #0b082940;
  line-height: 1.32; text-align: start;
}
.alert-icon { position: relative; flex: none; width: 3.7em; height: 3.7em; }
.alert-icon img { display: block; width: 100%; height: 100%; filter: drop-shadow(0 .2em .25em #11062f70); }
.alert-copy { display: grid; min-width: 0; max-width: 14em; gap: .1em; color: #fff7fa; font-weight: 440; }
.alert-copy b { font-size: 1.24em; font-weight: 680; color: white; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.alert-copy span { overflow-wrap: anywhere; }
.stream-alert strong.large { font-size: 1.1em; overflow-wrap: anywhere; }
.stream-alert strong {
  font-size: 2.1em; line-height: 1; letter-spacing: -.055em; rotate: -6deg;
  color: var(--spark); text-shadow: 0 .075em #b75618, 0 .09em .38em #ffbe371f;
}
.stream-alert[data-kind="follow"] {
  --spark: #ff9fce;
  background: linear-gradient(110deg, #862250, #471331 55%, #621938);
  border-radius: 1.3em 3em 3em 1.3em;
}
[data-kind="follow"] img { rotate: -12deg; }
[data-kind="follow"] .alert-icon::after {
  content: ""; position: absolute; bottom: 0; right: 0; height: 1.35em; width: 1.35em;
  background: linear-gradient(#fff 0 0) center / 58% 13% no-repeat,
              linear-gradient(#fff 0 0) center / 13% 58% no-repeat, #e81c47;
  border-radius: 50%; border: .13em solid #fff;
}
.stream-alert[data-kind="comment"] {
  --spark: #69f6ff;
  background: linear-gradient(110deg, #135065, #0b2439 55%, #113c47);
  border-radius: 1.5em 1.5em 1.5em .3em;
}
[data-kind="comment"] img { rotate: 8deg; }
[data-kind="comment"] .alert-copy b { color: var(--spark); }

/* Highlights and a single shock wave, without particle nodes or timers. */
.stream-alert::before, .alert-icon::before {
  content: ""; position: absolute; width: .85em; aspect-ratio: 1; top: .04em; right: 1.05em;
  background: var(--spark); clip-path: polygon(50% 0,64% 36%,100% 50%,64% 64%,50% 100%,36% 64%,0 50%,36% 36%);
}
.alert-icon::before { width: .65em; top: 8%; right: 91%; }
html[data-landing-motion="on"] .stream-alert { animation: arrive .47s cubic-bezier(.2,.86,.25,1.24); }
html[data-landing-motion="on"] .stream-alert::after {
    content: ""; position: absolute; inset: -.1em; border: .15em solid var(--spark); border-radius: inherit;
    animation: echo .78s .12s ease-out both; pointer-events: none;
  }
html[data-landing-motion="on"] .alert-icon img { animation: bloom .72s .06s cubic-bezier(.21,.9,.28,1.18) backwards; transform-origin: 50% 80%; }
html[data-landing-motion="on"] [data-kind="follow"] img { animation-name: beat; }
html[data-landing-motion="on"] [data-kind="follow"] .alert-icon::after { animation: pop .42s .32s backwards; }
html[data-landing-motion="on"] [data-kind="comment"] img { animation-name: bounce; }
html[data-landing-motion="on"] .alert-copy b, html[data-landing-motion="on"] .alert-copy span { animation: write-in .35s .12s ease-out backwards; }
html[data-landing-motion="on"] .alert-copy span { animation-delay: .2s; }
html[data-landing-motion="on"] .stream-alert strong { animation: pop .42s cubic-bezier(.24,.8,.27,1.45) backwards; }
html[data-landing-motion="on"] .stream-alert::before, html[data-landing-motion="on"] .alert-icon::before { animation: glint .86s .15s backwards; }
html[data-landing-motion="on"] .alert-icon::before { animation-delay: .31s; }
/* Each event throws a different pair of accents above the notification. */
html[data-landing-motion="on"] .alert-copy::before, html[data-landing-motion="on"] .alert-copy::after {
    content: ""; position: absolute; bottom: 94%; left: 18%; width: .45em; height: .8em;
    background: var(--spark); border-radius: .16em; box-shadow: 1.4em -.9em #fa6192, 2.4em .2em #ffa45c;
    pointer-events: none; animation: scatter 1.05s .17s ease-out both;
  }
html[data-landing-motion="on"] .alert-copy::after { left: auto; right: 18%; scale: -1 1; animation-delay: .3s; }
html[data-landing-motion="on"] [data-kind="follow"] .alert-copy::before, html[data-landing-motion="on"] [data-kind="follow"] .alert-copy::after {
    width: 1.4em; height: 1.4em; background: url('./pictures/heart.webp') center/contain no-repeat; box-shadow: none;
  }
html[data-landing-motion="on"] [data-kind="comment"] .alert-copy::before, html[data-landing-motion="on"] [data-kind="comment"] .alert-copy::after {
    height: .45em; border-radius: 50%; box-shadow: .8em 0 #07bccf, 1.6em 0 #6abaff;
  }
@keyframes scatter {
    0% { opacity: 0; transform: translateY(.6em) scale(.4); }
    30% { opacity: 1; }
    100% { opacity: 0; transform: translate(-1.8em,-2.6em) rotate(-26deg); }
  }
@keyframes arrive { from { opacity: 0; transform: translateY(.7em) scale(.86); } }
@keyframes echo { from { opacity: .66; } to { opacity: 0; transform: scale(1.22,1.62); } }
@keyframes bloom { from { transform: rotate(-42deg) scale(.24); } 60% { transform: rotate(12deg) scale(1.14); } }
@keyframes beat { 0%, 58% { transform: scale(.72); } 34%, 78% { transform: scale(1.16); } }
@keyframes bounce { from { transform: translateY(-1em) rotate(20deg); } 45% { transform: translateY(.25em) scale(1.1,.83); } }
@keyframes write-in { from { opacity: 0; transform: translateX(-.6em); } }
@keyframes pop { from { transform: scale(.55); } 65% { transform: scale(1.16); } }
@keyframes glint { from { transform: scale(0) rotate(-95deg); } 50% { transform: scale(1.55) rotate(90deg); } }
</style>
