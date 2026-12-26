<script setup lang="ts">
import type { SectionsContent } from './sections-content.ts';

defineProps<{ content: SectionsContent['recipes']; docs: (path: string) => string; all: string }>();
</script>

<template>
  <section class="recipes">
    <h2>{{ content.title }}</h2>
    <div class="tin">
      <ol>
        <li v-for="card in content.cards" :key="card.guide">
          <a :href="docs(`user/${card.guide}`)">
            <strong>{{ card.title }}</strong>
            <span>{{ card.text }}</span>
          </a>
        </li>
      </ol>
      <a class="tin-front" :href="docs('user/')"><span>{{ all }}</span></a>
    </div>
  </section>
</template>

<style scoped>
.recipes { width: var(--page-width); margin-inline: auto; padding-block: clamp(40px, 5vw, 80px); }
.tin { position: relative; margin-top: clamp(20px, 2.4vw, 34px); }
.recipes ol { display: grid; justify-items: center; margin: 0; padding: 0; list-style: none; }
.recipes li { width: calc(82% + var(--at) * 2.7%); }
.recipes li a {
  position: relative; display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); align-items: center; gap: 4px 5%; min-height: 76px; box-sizing: border-box;
  margin-top: 14px; padding: 8px clamp(18px, 2.6vw, 34px); color: #1d1a33;
  background: linear-gradient(#ff334f, #ff334f) bottom 9px left / 100% 2px no-repeat, linear-gradient(#fff, var(--paper) 30%);
  border-radius: 11px 11px 0 0; box-shadow: 0 0 0 1px #c9b78f70, 0 -10px 22px -10px #4b2a1666;
}
.recipes li a::before {
  content: ""; position: absolute; bottom: calc(100% - 1px); left: calc(3% + var(--at) * 15.5%); width: 16%; height: 15px;
  border-radius: 9px 9px 0 0; background: var(--tone); box-shadow: 0 0 0 1px #0002, inset 0 2px 0 #ffffff80;
}
.recipes li { --paper: #fff8e6; }
.recipes li:nth-child(1) { --at: 0; --tone: #ff8fa3; }
.recipes li:nth-child(2) { --at: 1; --tone: #58e2dc; }
.recipes li:nth-child(3) { --at: 2; --tone: #ffcb52; }
.recipes li:nth-child(4) { --at: 3; --tone: #a7d98b; }
.recipes li:nth-child(5) { --at: 4; --tone: #ff9d6c; }
.recipes li:nth-child(6) { --at: 5; --tone: #b9a5ff; }
.recipes strong { font-size: clamp(20px, 2vw, 29px); font-weight: 740; letter-spacing: -.032em; line-height: 1.12; text-wrap: balance; }
.recipes li span { color: #4a4358; font-size: clamp(15px, 1.2vw, 17.5px); line-height: 1.35; text-wrap: pretty; }
.recipes li a:focus-visible { outline-offset: -7px; }
.tin-front {
  position: relative; display: grid; place-items: center; min-height: clamp(150px, 16vw, 224px); border-radius: 8px 8px clamp(22px, 2.8vw, 38px) clamp(22px, 2.8vw, 38px);
  background:
    linear-gradient(#ffffff9c, #ffffff00 5px, #0000 11px, #00000038 13px, #0000 17px),
    radial-gradient(ellipse 60% 120% at 30% 0%, #ff8c9b80, transparent), linear-gradient(90deg, #8b0b24, transparent 7% 93%, #8b0b24), linear-gradient(#e8294a, #c8102e 70%, #9d0c26);
  box-shadow: inset 0 -5px 8px #6d081c, 0 -9px 14px -4px #3b0a1d90, 0 36px 50px -30px #3b0a1dc0;
}
.tin-front span {
  padding: 13px 30px; border-radius: 7px; background: #fffaf0; color: #1d1a33; font-size: clamp(18px, 1.7vw, 24px); font-weight: 720; letter-spacing: -.02em;
  box-shadow: inset 0 2px 5px #0003, 0 0 0 5px #e4b85c, 0 0 0 6px #7a5716, 0 -1px 0 6px #ffe6a8, 0 8px 12px #5d051890;
}
.tin-front:hover span { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }
.tin-front:focus-visible { outline-offset: -8px; }
@media (max-width: 759px) {
  .recipes li { width: calc(92% + var(--at) * 1.2%); }
  .recipes li a { grid-template-columns: minmax(0, 1fr); align-content: center; min-height: 106px; padding-bottom: 20px; }
}
@media (hover: hover) {
html[data-landing-motion="on"] .recipes li a { transition: translate .22s cubic-bezier(.2, .8, .3, 1.35); }
html[data-landing-motion="on"] .recipes li a:hover { translate: 0 -16px; }
}
html.dark .recipes li { --paper: #ecdcbb; }
html.dark .recipes li a { background: linear-gradient(#ff334f, #ff334f) bottom 9px left / 100% 2px no-repeat, linear-gradient(#f8ecd2, var(--paper) 30%); }
</style>
