<script setup lang="ts">
import type { SectionsContent } from './sections-content.ts';

defineProps<{ title: string; questions: SectionsContent['questions'] }>();
</script>

<template>
  <section class="questions" aria-labelledby="questions-title">
    <h2 id="questions-title">{{ title }}</h2>
    <div class="thread">
      <details v-for="{ question, answer } in questions" :key="question">
        <summary>{{ question }}</summary>
        <p>{{ answer }}</p>
      </details>
    </div>
  </section>
</template>

<style scoped>
.questions {
  display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); gap: 8%;
  width: var(--page-width); margin-inline: auto; padding-block: clamp(40px, 5vw, 80px) clamp(64px, 8vw, 128px);
}
.thread { display: grid; gap: 14px; align-content: start; }
.thread details { --asked: #c9f5f1; --told: var(--wash); }
.thread summary {
  display: flex; align-items: baseline; gap: .55em; box-sizing: border-box; width: fit-content; max-width: 94%; padding: 13px 22px 14px 18px; list-style: none;
  border-radius: 24px 24px 24px 5px; background: var(--asked); font-size: clamp(17px, 1.5vw, 21px); font-weight: 660; letter-spacing: -.015em; line-height: 1.3; text-wrap: pretty;
}
.thread summary::-webkit-details-marker { display: none; }
.thread summary::before {
  content: ""; flex: none; width: .5em; height: .5em; translate: 0 -.12em; rotate: 45deg;
  border: solid currentColor; border-width: .15em .15em 0 0;
}
.thread details[open] summary::before { rotate: 135deg; translate: 0 -.22em; }
.thread summary:hover { background: color-mix(in oklab, var(--asked), var(--aqua) 18%); }
.thread p {
  box-sizing: border-box; width: fit-content; max-width: 90%; margin: 8px 0 8px auto; padding: 15px 20px 16px; border-radius: 24px 24px 5px 24px;
  background: var(--told); font-size: 17px; line-height: 1.55; text-wrap: pretty;
}
@media (max-width: 759px) {
  .questions { grid-template-columns: minmax(0, 1fr); gap: 24px; }
}
html[data-landing-motion="on"] .thread details { interpolate-size: allow-keywords; }
html[data-landing-motion="on"] .thread details::details-content {
    block-size: 0; overflow: clip; contain: layout; opacity: 0;
    transition: block-size .28s cubic-bezier(.2, .8, .3, 1), opacity .2s, content-visibility .28s allow-discrete;
  }
html[data-landing-motion="on"] .thread details[open]::details-content { block-size: auto; opacity: 1; }
html[data-landing-motion="on"] .thread summary::before { transition: rotate .2s, translate .2s; }
html.dark .thread details { --asked: #0d4446; }
</style>
