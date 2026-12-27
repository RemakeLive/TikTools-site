<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import coinPicture from './pictures/coin.webp';
import type { LandingContent } from './content.ts';
import type { SectionsContent } from './sections-content.ts';
import type { CoinStacks } from './stage/coins.ts';
import type { Stage } from './stage/studio.ts';
import * as sound from './stage/sounds.ts';
import { calm } from './stage/motion.ts';
import { useStage } from './stage/use-stage.ts';

const props = defineProps<{ viewer: string; content: LandingContent; sections: SectionsContent; guide: string }>();

const POINTS_PER_LEVEL = 25;
const rate = ref(2);
const messages = ref(10);
const total = computed(() => rate.value * messages.value);
const level = computed(() => props.sections.level.replace('{level}', String(1 + Math.floor(total.value / POINTS_PER_LEVEL))));

const canvas = useTemplateRef('canvas');
let stacks: CoinStacks | undefined;
let stage: Stage | undefined;

const { flat } = useStage(canvas, ['gifts'], async ({ packs, signal, mount }) => {
  const { CoinStacks } = await import('./stage/coins.ts');
  if (signal.aborted) return;
  const compact = matchMedia('(max-width: 759px)');
  stacks = new CoinStacks(packs[0]!, () => compact.matches);
  stacks.lead = () => stage?.predicting ? sound.lead() : 0;
  stacks.onContact = at => {
    if (!visible) return;
    if (opening) {
      if (!inFocus) return;
      // One continuous pour starts at the first impact. Disarm the other
      // initial contacts before the renderer can queue another one.
      stacks?.silence();
      stage?.contact(() => playOpening(at));
    } else stage?.contact(() => sound.effect(() => sound.coinContact(at, 'points')));
  };
  stage = mount(stacks);
  stacks.set(messages.value, rate.value, opening && sound.soundEnabled.value);
  stage.wake();
  signal.addEventListener('abort', () => { stacks = undefined; stage = undefined; }, { once: true });
}, '-12% 0%');

const coins = useTemplateRef('coins');
let visible = false;
let inFocus = false;
let opening = true;

function playOpening(at?: sound.Strike): void {
  if (!opening || !inFocus || !sound.soundEnabled.value || document.hidden) return;
  // Scrolling into focus can also catch a partially settled pile.
  if (!at) stacks?.silence();
  opening = false;
  sound.effect(() => sound.initialPile(at));
}

function staticOpening(): void {
  if (!opening || !inFocus || !sound.soundEnabled.value || document.hidden) return;
  if (flat.value || calm.value || stacks?.solid()) playOpening();
  // A muted initial drop still has physical contacts ahead of it. Re-arm
  // them only while the opening is pending and the section is in focus.
  else stacks?.armPendingContacts();
}
watch([flat, calm], staticOpening);
watch(coins, (element, _, cleanup) => {
  if (!element) return;
  const view = new IntersectionObserver(entries => {
    const ratio = entries.at(-1)!.intersectionRatio;
    visible = ratio > 0;
    // The bottom of the editor may expose a sliver of the next section.
    inFocus = ratio >= .5;
    if (visible) staticOpening();
    else {
      stacks?.silence();
      sound.stop('points');
    }
  }, { threshold: [0, .5] });
  view.observe(element);
  cleanup(() => {
    view.disconnect();
    sound.stop('points');
  });
}, { flush: 'post' });

watch(sound.soundEnabled, enabled => {
  if (!enabled) stacks?.silence();
  else staticOpening();
});

watch([messages, rate], ([nextStacks, nextRate], [oldStacks, oldRate]) => {
  if (opening) stacks?.silence();
  opening = false;
  // A quick reversal must not leave the old payout playing behind the new one.
  sound.stop('points');
  const area = coins.value?.getBoundingClientRect();
  const audible = sound.soundEnabled.value && !document.hidden && !!area && area.bottom > 0 && area.top < innerHeight;
  const animate = !!stacks && !flat.value && !calm.value;
  stacks?.set(nextStacks, nextRate, animate && audible);
  stage?.wake();
  if (!audible) return;

  // During lazy loading, give the same immediate feedback as the static
  // view. Mounting later populates the edited stack silently.
  const kept = Math.min(nextStacks, oldStacks) * Math.min(nextRate, oldRate);
  const added = nextStacks * nextRate - kept;
  if (added && !animate) sound.coinContacts(added, 0, 'points');
  else if (!added && oldStacks * oldRate > kept) sound.effect(sound.liftCoins);
});
</script>

<template>
  <section class="points point-example">
    <div class="points-inside">
      <div class="points-copy">
        <h2>{{ content.pointsTitle }}</h2>
        <p>{{ content.pointsText }}</p>
      </div>
      <div class="points-sample">
        <div ref="coins" class="coins-stage" aria-hidden="true">
          <canvas v-if="!flat" ref="canvas"></canvas>
          <div v-else class="flat-stacks" :style="{ '--coins': rate, '--coin-face': `url(${coinPicture})` }">
            <i v-for="message in messages" :key="message + '-' + rate" :data-empty="rate === 0 || undefined"></i>
          </div>
        </div>
        <div class="score">
          <bdi>{{ viewer }}</bdi>
          <output>{{ total }} {{ total === 1 ? content.point : content.points }}</output>
          <div class="score-level">
            <span :key="level">{{ level }}</span>
            <svg viewBox="0 0 400 18" aria-hidden="true">
              <path class="track" d="M9 9H391" />
              <path class="earned" d="M9 9H391" pathLength="100" stroke-dasharray="100" :stroke-dashoffset="100 - total" />
              <path class="ticks" d="M104.5 3v12M200 3v12M295.5 3v12" />
            </svg>
          </div>
        </div>
      </div>
      <div class="points-controls">
        <label>{{ content.rate }}
          <span aria-hidden="true">{{ rate }}</span>
          <input v-model.number="rate" class="fader" type="range" :aria-label="content.rate" min="0" max="10" :style="{ '--at': rate / 10 }" />
        </label>
        <label>{{ content.messages }}
          <span aria-hidden="true">{{ messages }}</span>
          <input v-model.number="messages" class="fader" type="range" :aria-label="content.messages" min="1" max="10"
            :style="{ '--at': (messages - 1) / 9 }" />
        </label>
        <p>{{ sections.levelNote }}</p>
        <a :href="guide">{{ content.pointGuide }}</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.points {
  --set: #11b5b1; --set-ink: #04211f; --set-soft: #053f3d; --groove: #04211f; --level: #ffd25e;
  background: radial-gradient(ellipse 60% 74% at 34% 72%, color-mix(in oklab, var(--set), white 34%), transparent), var(--set);
  color: var(--set-ink); overflow: clip;
}
.points-inside {
  display: grid; grid-template: "sample copy" auto "sample controls" 1fr / minmax(0, 7fr) minmax(0, 5fr); gap: 0 5%;
  width: var(--page-width); margin-inline: auto;
}
.points-copy { grid-area: copy; padding-top: clamp(48px, 7vw, 112px); }
.points p { color: var(--set-soft); font-size: clamp(16px, 1.25vw, 19px); line-height: 1.52; text-wrap: pretty; }
.points-copy p { margin-top: 16px; }
.points-sample {
  grid-area: sample; display: flex; flex-direction: column-reverse; gap: 10px;
  min-width: 0; min-height: clamp(480px, 52vw, 740px);
}
.coins-stage { position: relative; flex: 1; }
.points-sample canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.score { position: relative; z-index: 1; display: grid; justify-items: start; gap: 2px; padding-top: clamp(48px, 7vw, 112px); }
.score bdi { max-width: 100%; overflow: hidden; text-overflow: ellipsis; font-size: clamp(18px, 1.7vw, 25px); font-weight: 660; line-height: 1.2; }
.score output { font-size: clamp(50px, 7.4vw, 108px); font-weight: 780; letter-spacing: -.055em; line-height: .94; font-variant-numeric: tabular-nums; white-space: nowrap; }
.score-level { display: flex; align-items: center; gap: 14px; margin-top: 14px; font-size: clamp(16px, 1.35vw, 20px); font-weight: 680; }
.score-level svg { width: clamp(170px, 21vw, 300px); height: auto; }
.score-level path { fill: none; stroke-width: 14; stroke-linecap: round; }
.score-level .track { stroke: #04211f3d; }
.score-level .earned { stroke: #ffd25e; }
.score-level .ticks { stroke: var(--set-ink); stroke-width: 2.5; stroke-linecap: butt; opacity: .55; }
.points-controls { grid-area: controls; display: grid; align-content: start; justify-items: start; gap: 22px; margin-top: 30px; padding-bottom: clamp(48px, 7vw, 112px); }
.points-controls label { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 6px; width: 100%; font-size: 17px; font-weight: 640; }
.points-controls label span { font-size: 26px; font-weight: 760; font-variant-numeric: tabular-nums; line-height: 1; }
.points-controls input { grid-column: 1 / -1; }
.points-controls a { display: inline-flex; align-items: center; min-height: 44px; margin-top: -10px; font-weight: 660; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
.points-controls a:hover { text-decoration-thickness: 4px; }
.flat-stacks { position: absolute; inset: auto 0 6%; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); align-items: end; gap: 42px 10px; }
.flat-stacks i {
  --edge: clamp(7px, .96vw, 13px);
  --face: clamp(24px, 3vw, 42px);
  position: relative; width: 90%; justify-self: center; height: calc(var(--coins) * var(--edge) + var(--face) / 2);
  border-radius: 0 0 50% 50% / 0 0 calc(var(--face) / 2) calc(var(--face) / 2);
  background:
    linear-gradient(90deg, #73310088, #fff4c088 22%, transparent 46%, #993d0044 75%, #78360099),
    repeating-linear-gradient(90deg, #66310030 0 1px, transparent 1px 3px),
    linear-gradient(to top, #905016 0 10%, #e5a73e 20% 42%, #ffdc7a 70%, #bd7420 96%) 0 0 / 100% var(--edge);
  filter: drop-shadow(0 4px 3px #043a354d);
}
.flat-stacks i[data-empty] { height: 0; visibility: hidden; }
.flat-stacks i::before, .flat-stacks i::after {
  content: ""; position: absolute; inset: calc(var(--face) / -2) 0 auto; height: var(--face); border-radius: 50%;
}
.flat-stacks i::before {
  background: var(--coin-face) center / 105% 111% no-repeat, #e8a22f;
  box-shadow: inset 0 1px 1px #fff7d6, inset 0 -2px 1px #c98523;
}
.flat-stacks i::after {
  background: linear-gradient(115deg, transparent 28%, #fff6bd99 50%, transparent 72%) 100% 0 / 300% 100%;
  opacity: 0;
}
@media (max-width: 759px) {
  .points-inside { grid-template: "copy" "sample" "controls" / minmax(0, 1fr); }
  .points-sample { min-height: 0; }
  .coins-stage { flex: none; height: clamp(190px, 53vw, 280px); }
  .flat-stacks { inset: 0 4% 0; place-content: center; gap: 19px 9px; padding-top: 16px; }
  .flat-stacks i { --edge: clamp(4px, 1.35vw, 7px); --face: 22px; }
  .score-level { gap: 8px; width: 100%; }
  .score-level svg { flex: 1; min-width: 0; max-width: 300px; }
  .score { padding-top: 26px; }
  .score output { max-width: 100%; font-size: clamp(37px, 13vw, 76px); white-space: normal; overflow-wrap: anywhere; }
  .points-controls { margin-top: 0; }
}
html[data-landing-motion="on"] .score-level .earned { transition: stroke-dashoffset .4s ease-out; }
html[data-landing-motion="on"] .score-level span { animation: level-change .42s ease-out; }
html[data-landing-motion="on"] .flat-stacks i:not([data-empty])::after { animation: catch-light .36s ease-out; }
@keyframes level-change { 38% { transform: translateY(-.2em) scale(1.1); } }
@keyframes catch-light {
  30% { opacity: 1; }
  to { background-position: 0 0; }
}
html.dark .points { --groove: #7fb9b5; --set: #07393b; --set-ink: #e9fffb; --set-soft: #a5dcd8; }
html.dark .points { background: radial-gradient(ellipse 60% 74% at 34% 72%, #0f5f60, transparent), var(--set); }
html.dark .points .track { stroke: #ffffff30; }
</style>
