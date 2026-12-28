<script setup lang="ts">
import { repositoryUrl } from './links.ts';
import { plateFacts, type SectionsContent } from './sections-content.ts';

defineProps<{ content: SectionsContent['plate']; docs: (path: string) => string }>();
const license = `${repositoryUrl}/blob/remake/LICENSE`;
</script>

<template>
  <section class="back">
    <div class="back-heading">
      <h2>{{ content.title }}</h2>
      <p>{{ content.text }}</p>
    </div>
    <div class="back-panel">
      <div class="plate">
        <p class="plate-maker">RemakeLive Studio</p>
        <dl>
          <div v-for="fact in plateFacts" :key="fact" :data-fact="fact">
            <dt>{{ content.facts[fact].label }}</dt>
            <dd>
              <a v-if="fact === 'license'" :href="license" target="_blank" rel="noreferrer">{{ content.facts[fact].value }}</a>
              <a v-else-if="fact === 'account'" :href="docs('user/web-app.html#connect')">{{ content.facts[fact].value }}</a>
              <template v-else>{{ content.facts[fact].value }}</template>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  </section>
</template>

<style scoped>
.back { width: var(--page-width); margin-inline: auto; padding-block: clamp(56px, 7vw, 112px); }
.back-heading p { margin-top: 12px; color: var(--muted); font-size: clamp(16px, 1.25vw, 19px); }
.back-panel {
  --inset: clamp(18px, 2.7vw, 38px);
  --rivet: radial-gradient(circle at 42% 34%, #fff 0 8%, #e9d9b4 22%, #a98540 52%, #6f5320 60%, transparent 64%);
  position: relative; margin-top: clamp(24px, 3vw, 42px); padding: clamp(58px, 6.4vw, 92px) clamp(14px, 7vw, 104px); border-radius: clamp(30px, 5vw, 72px);
  background:
    var(--rivet) left var(--inset) top var(--inset) / 20px 20px no-repeat, var(--rivet) right var(--inset) top var(--inset) / 20px 20px no-repeat,
    var(--rivet) left var(--inset) bottom var(--inset) / 20px 20px no-repeat, var(--rivet) right var(--inset) bottom var(--inset) / 20px 20px no-repeat,
    linear-gradient(168deg, #3fd6cf, #11b5b1 30%, #0b9a97 78%, #087b79);
  box-shadow: inset 0 3px 2px #b9fff8, inset 0 -8px 14px -4px #04605f, 0 34px 60px -34px #04403fb0;
}
.back-panel::before, .back-panel::after {
  content: ""; position: absolute; left: 50%; translate: -50%; width: min(52%, 460px); height: clamp(16px, 1.7vw, 24px); opacity: .92;
  background: radial-gradient(ellipse at 50% 30%, #053c3b, #032827) 50% / 100% 100%;
  mask: repeating-linear-gradient(90deg, #000 0 14px, transparent 14px 26px);
}
.back-panel::before { top: clamp(21px, 2.3vw, 34px); }
.back-panel::after { bottom: clamp(21px, 2.3vw, 34px); }
.plate {
  --etch: #1d1a33;
  position: relative; padding: clamp(14px, 1.7vw, 24px); border-radius: 14px; color: var(--etch);
  background:
    var(--rivet) left 9px top 9px / 13px 13px no-repeat, var(--rivet) right 9px top 9px / 13px 13px no-repeat,
    var(--rivet) left 9px bottom 9px / 13px 13px no-repeat, var(--rivet) right 9px bottom 9px / 13px 13px no-repeat,
    repeating-linear-gradient(90deg, #ffffff12 0 1px, #0000000a 1px 3px),
    linear-gradient(104deg, #e9e4d8, #cdc6b6 24%, #f6f2e9 47%, #d3ccbd 71%, #eae5da);
  box-shadow: inset 0 1px 0 #fff, inset 0 -1px 1px #8d8570, 0 1px 1px #04403f, 0 7px 16px -5px #03302f;
}
.plate-maker {
  display: flex; align-items: center; gap: .4em; margin: 0 14px clamp(10px, 1.2vw, 16px); padding: .32em .6em; border-radius: 7px;
  background: var(--etch); color: #f3eee2; font-size: clamp(22px, 2.5vw, 36px); font-weight: 780; letter-spacing: -.045em; line-height: 1.2;
}
.plate-maker::before { content: ""; width: 1.1em; height: 1.1em; background: url('../../design/signal.svg') center / contain no-repeat; }
.plate dl { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); margin: 0 14px; border: 2px solid var(--etch); border-radius: 7px; overflow: hidden; }
.plate dl > div { grid-column: span 3; padding: 10px 14px 13px; border: solid var(--etch); border-width: 0 0 2px; }
.plate dt { font-size: 14px; font-weight: 560; color: #4b465f; }
.plate dd { margin: 2px 0 0; font-size: clamp(16px, 1.5vw, 21px); font-weight: 690; letter-spacing: -.015em; line-height: 1.24; text-shadow: 0 1px 0 #ffffffb0; text-wrap: pretty; }
.plate a { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
.plate a:hover { text-decoration-thickness: 3px; }
.plate a:focus-visible { outline-color: var(--etch); }
@media (min-width: 760px) {
  .plate dl > :nth-child(odd) { border-right-width: 2px; }
  .plate dl > :nth-last-child(-n + 2) { border-bottom-width: 0; }
}
@media (max-width: 759px) {
  .plate dl > div { grid-column: 1 / -1; }
  .plate dl > :last-child { border-bottom-width: 0; }
}
html.dark .back-panel { filter: brightness(.82) saturate(.92); }
</style>
