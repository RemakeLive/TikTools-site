<script setup lang="ts">
import { computed, ref } from 'vue';
import type { LandingContent } from './content.ts';

defineProps<{ viewer: string; content: LandingContent; guide: string }>();
const rate = ref(2);
const messages = ref(10);
const total = computed(() => rate.value * messages.value);
</script>

<template>
  <section class="example point-example">
    <div class="example-copy">
      <h2>{{ content.pointsTitle }}</h2>
      <p>{{ content.pointsText }}</p>
      <label>{{ content.rate }}
        <span aria-hidden="true">{{ rate }}</span>
        <input type="range" v-model.number="rate" :aria-label="content.rate" min="0" max="10" :style="{ '--fill': rate * 10 + '%' }" />
      </label>
      <label>{{ content.messages }}
        <span aria-hidden="true">{{ messages }}</span>
        <input type="range" v-model.number="messages" :aria-label="content.messages" min="1" max="10" :style="{ '--fill': (messages - 1) / 9 * 100 + '%' }" />
      </label>
      <a :href="guide">{{ content.pointGuide }} <span aria-hidden="true">→</span></a>
    </div>
    <div class="points-sample">
      <div class="point-dial">
        <svg viewBox="0 0 320 244" aria-hidden="true">
          <defs>
            <linearGradient id="reward" x2="1" y2="0">
              <stop stop-color="#ff8846" /><stop offset=".54" stop-color="#ffce52" /><stop offset="1" stop-color="#fff3a7" />
            </linearGradient>
            <path id="dial" d="M45.685 214 A132 132 0 1 1 274.315 214" pathLength="100" />
          </defs>
          <g fill="none" stroke-width="9" stroke-linecap="round">
            <use href="#dial" stroke="#ffffff20" />
            <use class="earned" href="#dial" stroke="url(#reward)" stroke-dasharray="100" :stroke-dashoffset="100 - total" />
            <use href="#dial" transform="translate(160 148) scale(.88) translate(-160 -148)"
              stroke="#ffe9c270" stroke-width="7" stroke-linecap="butt" stroke-dasharray=".32 1.68" />
          </g>
          <circle class="needle" :style="{ transform: 'rotate(' + total * 2.4 + 'deg)' }"
            cx="45.685" cy="214" r="6" stroke="#fff9db" fill="#ffb332" stroke-width="3" />
          <g fill="#ecdbd2" font-size="12" text-anchor="middle">
            <text x="46" y="239">0</text><text x="274" y="239">100</text>
          </g>
        </svg>
        <output :key="total">{{ total }} {{ total === 1 ? content.point : content.points }}</output>
        <span><bdi>{{ viewer }}</bdi> · {{ messages }} × {{ rate }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.points-sample {
  background: radial-gradient(ellipse at 50% 78%, #6e3b21a1, transparent 65%),
    radial-gradient(ellipse at 50% 0%, #473623, transparent 74%), #15141b;
  color: #ffeed2; container-type: inline-size;
}
.point-dial {
  position: relative; width: min(86cqw, 398px); aspect-ratio: 320/244;
  display: grid; place-items: center; font-size: min(3.9cqw, 18px);
}
.point-dial svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.earned { filter: drop-shadow(0 0 7px #ffac4066); }
.needle { transform-origin: 160px 148px; filter: drop-shadow(0 0 4px #fff3ae); }
.point-dial output {
  position: absolute; top: 49%; font-weight: 710; letter-spacing: -.045em; line-height: 1.06;
  font-size: 2.34em; font-variant-numeric: tabular-nums;
}
.point-dial output::before {
  content: ""; position: absolute; bottom: 122%; left: 50%; translate: -50%; width: 1.68em; aspect-ratio: 1;
  background: url('./token.svg') center/contain no-repeat; filter: drop-shadow(0 4px 12px #ffb83e55);
}
.point-dial span {
  position: absolute; top: 70%; font-size: .95em; display: flex; align-items: center; gap: .42em;
  max-width: 62%; white-space: nowrap; font-variant-numeric: tabular-nums;
}
.point-dial bdi { overflow: hidden; text-overflow: ellipsis; }
@media (prefers-reduced-motion: no-preference) {
  .earned { transition: stroke-dashoffset .45s ease-out; }
  .needle { transition: transform .45s ease-out; }
  .point-dial output { animation: update-score .36s ease-out; }
  .point-dial output::before { animation: toss .52s cubic-bezier(.22,.78,.35,1.2); }
  @keyframes update-score { 30% { transform: translateY(-.07em) scale(1.045); } }
  @keyframes toss { from { transform: rotateY(-180deg) rotate(-20deg); } 45% { transform: translateY(-12%) rotateY(-90deg); } }
}
</style>
