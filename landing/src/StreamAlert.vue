<script setup lang="ts">
import type { AlertKind } from './content.ts';
import { giftPictures } from './gift-pictures.ts';

defineProps<{ kind: AlertKind; name: string; message: string; count: number }>();
</script>

<template>
  <span class="stream-alert" :data-kind="kind" :class="{ many: kind === 'gift' && count >= 1000 }">
    <span class="shimmer" aria-hidden="true"></span>
    <span class="accents" aria-hidden="true"><i v-for="n in 6" :key="n"></i></span>
    <span class="alert-icon" aria-hidden="true">
      <img :src="giftPictures[kind]" alt="" width="256" height="256" />
    </span>
    <span class="alert-copy">
      <b dir="auto">{{ name }}</b>
      <span dir="auto">{{ message }}</span>
    </span>
    <strong v-if="kind === 'gift'" :key="count">×{{ count }}</strong>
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
/* Give long totals a full row, including in the smallest television preview. */
.stream-alert.many {
  display: inline-grid; grid-template-columns: auto minmax(0, 1fr); row-gap: .18em;
  padding-inline: .8em 1.4em; border-radius: 1.7em;
}
.many .alert-icon { grid-row: span 2; width: 3.15em; height: 3.15em; }
.many strong { grid-column: 2; }
.stream-alert.many strong { font-size: 1.12em; rotate: none; overflow-wrap: anywhere; font-variant-numeric: tabular-nums; }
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

/* The two glints also work as stationary highlights in reduced motion. */
.stream-alert::before, .alert-icon::before {
  content: ""; position: absolute; width: .85em; aspect-ratio: 1; top: .04em; right: 1.05em;
  background: var(--spark); clip-path: polygon(50% 0,64% 36%,100% 50%,64% 64%,50% 100%,36% 64%,0 50%,36% 36%);
}
.alert-icon::before { width: .65em; top: 8%; right: 91%; }
.shimmer, .accents { display: none; pointer-events: none; position: absolute; inset: 0; }
html[data-landing-motion="on"] .stream-alert { animation: arrive .4s cubic-bezier(.2,.86,.25,1.2); }
html[data-landing-motion="on"] .stream-alert::after {
  content: ""; position: absolute; inset: -.1em; border: .15em solid var(--spark); border-radius: inherit;
  animation: echo .62s .08s ease-out both; pointer-events: none;
}
html[data-landing-motion="on"] .alert-icon img { animation: bloom .58s ease-out; transform-origin: 50% 80%; }
html[data-landing-motion="on"] [data-kind="follow"] img { animation-name: beat; }
html[data-landing-motion="on"] [data-kind="follow"] .alert-icon::after { animation: pop .38s .11s backwards; }
html[data-landing-motion="on"] [data-kind="comment"] img { animation: bounce .4s ease-out; }
html[data-landing-motion="on"] .alert-copy b, html[data-landing-motion="on"] .alert-copy span { animation: write-in .23s ease-out backwards; }
html[data-landing-motion="on"] .alert-copy span { animation-delay: .045s; }
html[data-landing-motion="on"] .stream-alert strong { animation: pop .36s ease-out; }
html[data-landing-motion="on"] .stream-alert::before, html[data-landing-motion="on"] .alert-icon::before { animation: glint .74s .1s backwards; }
html[data-landing-motion="on"] .alert-icon::before { animation-delay: .26s; }

/* One pass of reflected light behind the text. Only these two layers clip or
   scatter, so animating them cannot change the measured gift shelves. */
html[data-landing-motion="on"] .shimmer { display: block; overflow: hidden; border-radius: inherit; }
.shimmer::before {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(115deg, transparent 29%, #fff1 43%, #fff3 44%, #fff1 47%, transparent 59%);
  animation: sweep .58s .04s ease-in-out both;
}
html[data-landing-motion="on"] .accents { display: block; }
.accents i {
  --dx: -3.8em; --dy: -1.25em; --spin: -105deg;
  position: absolute; left: 13%; bottom: 78%; width: 1.1em; height: 1.1em;
  opacity: 0; animation: lift .74s .04s ease-out;
}
.accents i:nth-child(even) { left: auto; right: 13%; scale: -1 1; animation-delay: .09s; }
.accents i:nth-child(3), .accents i:nth-child(4) {
  --dx: -1.45em; --dy: -2.05em; --spin: -54deg; bottom: 89%;
  font-size: .87em; animation-delay: .16s;
}
.accents i:nth-child(5), .accents i:nth-child(6) {
  --dx: .8em; --dy: -2.7em; --spin: 38deg; bottom: 92%;
  font-size: .68em; animation-delay: .23s;
}
[data-kind="gift"] .accents i {
  border-radius: 80% 18% 70% 34%;
  background: linear-gradient(140deg, #ffb4ce, #fe6d8a 42%, #ee1741 46%, #ac0942);
}
[data-kind="follow"] .accents i {
  background: url('./pictures/heart.webp') center/contain no-repeat;
  animation-name: float-heart; animation-duration: .94s;
}
[data-kind="comment"] .accents i {
  border-radius: 50%; background: radial-gradient(circle at 30% 27%, #fff 9%, #7dfdff 16%, #15cdda 58%, #0e649a);
  box-shadow: inset 0 0 0 .07em #0a819955;
  animation-name: bubble; animation-duration: .49s;
}

@keyframes lift {
  0% { transform: translateY(.3em) scale(.25); }
  16%, 65% { opacity: 1; }
  54% { transform: translate(calc(var(--dx) * .74), var(--dy)) rotate(var(--spin)); }
  100% { transform: translate(var(--dx), .3em) rotate(calc(var(--spin) * 2)) scale(.5); }
}
@keyframes float-heart {
  0% { transform: scale(.2); }
  18%, 66% { opacity: 1; }
  50% { transform: translate(calc(var(--dx) * .68), var(--dy)) rotate(-24deg) scale(1.25); }
  100% { transform: translate(var(--dx), calc(var(--dy) - 1.4em)) rotate(10deg) scale(.8); }
}
@keyframes bubble {
  0% { transform: scale(.15); }
  25%, 70% { opacity: 1; }
  70% { transform: translate(var(--dx), var(--dy)); }
  100% { transform: translate(var(--dx), calc(var(--dy) - .45em)) scale(1.5); }
}
@keyframes sweep { from { transform: translateX(-80%); } to { transform: translateX(80%); } }
@keyframes arrive { from { opacity: .58; transform: translateY(.37em) scale(.89); } }
@keyframes echo { from { opacity: .6; } to { opacity: 0; transform: scale(1.22,1.54); } }
@keyframes bloom { from { transform: rotate(-42deg) scale(.24); } 44% { transform: rotate(12deg) scale(1.14); } }
@keyframes beat { 0%, 42% { transform: scale(.8); } 20%, 65% { transform: scale(1.18); } }
@keyframes bounce { from { transform: translateY(-.65em) rotate(20deg); } 24% { transform: translateY(.18em) scale(1.1,.83); } 64% { transform: translateY(-.1em); } }
@keyframes write-in { from { opacity: .6; transform: translateX(-.35em); } }
@keyframes pop { from { transform: scale(.64); } 65% { transform: scale(1.14); } }
@keyframes glint { from { transform: scale(0) rotate(-95deg); } 50% { transform: scale(1.55) rotate(90deg); } }
</style>
