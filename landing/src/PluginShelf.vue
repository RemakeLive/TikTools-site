<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { cartridgeIds, type CartridgeId, type SectionsContent } from './sections-content.ts';
import type { Shelf } from './stage/shelf.ts';
import type { Stage } from './stage/studio.ts';
import * as sound from './stage/sounds.ts';
import { useStage } from './stage/use-stage.ts';

defineProps<{ content: SectionsContent['plugins']; docs: (path: string) => string }>();

const looks: Record<CartridgeId, { color: string; tone: string }> = {
  hotkeys: { color: '#11b5b1', tone: '#58f0e8' },
  minecraft: { color: '#17a673', tone: '#bfeacb' },
  peak: { color: '#ff7a3d', tone: '#9fdcec' },
  repo: { color: '#3a3363', tone: '#ffbf3a' },
  sonora: { color: '#ff334f', tone: '#ff9fb0' },
  textintel: { color: '#ff8fb0', tone: '#58f0e8' },
  own: { color: '#fff1dc', tone: '#ffd9dd' },
};
const pictures = import.meta.glob<string>('./pictures/cartridges/*.webp', { eager: true, import: 'default' });
const command = 'tiktools-plugin new acme.hello --template napi-vm-ts --dir acme-hello';

const canvas = useTemplateRef('canvas');
const tabs = useTemplateRef<HTMLButtonElement[]>('tabs');
const chosen = ref<CartridgeId>('hotkeys');
let shelf: Shelf | undefined;
let stage: Stage | undefined;

const { flat } = useStage(canvas, ['shelf'], async ({ studio, packs, canvas: frame, signal, mount }) => {
  const [{ Shelf }, { cartridgeLabel }] = await Promise.all([import('./stage/shelf.ts'), import('./stage/pictures.ts')]);
  if (signal.aborted) return;
  const labels = cartridgeIds.map((id) => ({
    color: looks[id].color, label: studio.renderer.picture(cartridgeLabel(id, looks[id].tone)),
  }));
  signal.addEventListener('abort', () => {
    labels.forEach(({ label }) => studio.renderer.deletePicture(label));
    shelf = undefined;
    stage = undefined;
  }, { once: true });
  const set = shelf = new Shelf(packs[0]!, labels);
  set.chosen = cartridgeIds.indexOf(chosen.value);
  stage = mount(set);
  const arrange = (): void => {
    const area = frame.getBoundingClientRect();
    set.arrange(tabs.value!.map((tab) => {
      const { left, width } = tab.getBoundingClientRect();
      const { top } = tab.querySelector('.shelf-tag')!.getBoundingClientRect();
      return { x: left + width / 2 - area.left, y: area.bottom - top + 5, width: Math.min(width * .84, 138) };
    }));
    stage!.wake();
  };
  arrange();
  const sizes = new ResizeObserver(arrange);
  for (const element of [frame, ...tabs.value!]) sizes.observe(element);
  signal.addEventListener('abort', () => sizes.disconnect());
});

function choose(index: number, focus = false): void {
  if (chosen.value !== cartridgeIds[index]) sound.effect(sound.cartridge);
  chosen.value = cartridgeIds[index]!;
  if (focus) tabs.value![index]!.focus();
  if (shelf) shelf.chosen = index;
  stage?.wake();
}

function point(index: number): void {
  if (shelf) shelf.near = index;
  stage?.wake();
}

function walk(event: KeyboardEvent): void {
  const last = cartridgeIds.length - 1;
  const at = cartridgeIds.indexOf(chosen.value);
  const next = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  choose(next, true);
}
</script>

<template>
  <section id="plugins" class="plugins">
    <div class="awning" aria-hidden="true"><i></i></div>
    <div class="plugins-inside">
      <div class="plugins-heading">
        <h2>{{ content.title }}</h2>
        <p>{{ content.text }}</p>
      </div>
      <div class="shelf" @pointerleave="point(-1)">
        <canvas v-if="!flat" ref="canvas" aria-hidden="true"></canvas>
        <div class="shelf-row" role="tablist" :aria-label="content.title" @keydown="walk">
          <button v-for="(id, index) in cartridgeIds" :id="`cartridge-${id}`" :key="id" ref="tabs" type="button" role="tab" class="shelf-place"
            :aria-selected="chosen === id" :aria-controls="`details-${id}`" :tabindex="chosen === id ? 0 : -1"
            :style="{ '--shell': looks[id].color }" @click="choose(index)" @pointerenter="point(index)">
            <img v-if="flat" :src="pictures[`./pictures/cartridges/${id}.webp`]" alt="" width="248" height="288" loading="lazy" />
            <span class="shelf-tag">{{ content.cartridges[id].name }}</span>
          </button>
        </div>
      </div>
      <div class="plugins-notes">
        <div class="cartridge-panels">
          <div v-for="id in cartridgeIds" :id="`details-${id}`" :key="id" class="cartridge-details" :class="{ chosen: chosen === id }"
            role="tabpanel" tabindex="0" :aria-labelledby="`cartridge-${id}`">
            <h3>{{ content.cartridges[id].name }}</h3>
            <p>{{ content.cartridges[id].does }}</p>
            <p v-if="content.cartridges[id].needs" class="cartridge-needs">{{ content.cartridges[id].needs }}</p>
            <code v-if="id === 'own'">{{ command }}</code>
          </div>
        </div>
        <div class="plugins-links">
          <p>{{ content.trust }}</p>
          <a :href="docs('user/plugins/')">{{ content.browse }}</a>
          <a :href="docs('developer/plugins/quickstart.html')">{{ content.build }}</a>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.plugins {
  --set: #ffc13b;
  --set-ink: #2b1a00;
  --set-soft: #5c3c00;
  --tag: #fffaf0;
  background: radial-gradient(ellipse 70% 60% at 50% 48%, color-mix(in oklab, var(--set), white 34%), transparent), var(--set);
  color: var(--set-ink);
  overflow: clip;
}
.awning { --stripe: clamp(44px, 5vw, 76px); height: calc(var(--stripe) * 1.5); filter: drop-shadow(0 9px 7px #7a3f0070); }
.awning i {
  display: block; height: 100%;
  background:
    linear-gradient(#0005, #0000 9%, #ffffff30 58%, #0000 66%, #0000002b),
    linear-gradient(90deg, #d81b3c 50%, #fff4e0 50%) 50% 0 / calc(var(--stripe) * 2) 100%;
  mask:
    linear-gradient(#000 0 0) top / 100% calc(100% - var(--stripe) / 2 + 1px) no-repeat,
    radial-gradient(circle calc(var(--stripe) / 2) at 50% 0, #000 97%, #0000) calc(50% + var(--stripe) / 2) 100% / var(--stripe) calc(var(--stripe) / 2) repeat-x;
}
.plugins-inside { width: var(--page-width); margin-inline: auto; padding-block: clamp(40px, 4.6vw, 74px) clamp(56px, 7vw, 112px); }
.plugins-heading { display: grid; gap: 14px; }
.plugins h2 { max-width: 14em; }
.plugins p { max-width: 38rem; color: var(--set-soft); font-size: clamp(16px, 1.25vw, 19px); line-height: 1.52; text-wrap: pretty; }
.shelf { position: relative; margin-top: clamp(8px, 2vw, 28px); }
.shelf canvas { position: absolute; inset: 0 -40px -26px; width: calc(100% + 80px); height: calc(100% + 26px); pointer-events: none; }
.shelf-row {
  --bay: calc(min(13vw, 162px) + 84px); --rail: 34px;
  position: relative; display: grid; grid-template-columns: repeat(7, minmax(0, 1fr));
  background:
    linear-gradient(transparent calc(100% - var(--rail)), #ffffffd9 0, #fff0 calc(100% - var(--rail) * .78), #0000 calc(100% - var(--rail) * .22), #00000038) top / 100% var(--bay),
    linear-gradient(transparent calc(100% - var(--rail)), #f4f6fa 0, #c3c8d4 calc(100% - var(--rail) * .8), #8f95a6 calc(100% - var(--rail) * .7), #eef1f6 calc(100% - var(--rail) * .62), #c3c8d4 calc(100% - var(--rail) * .46), #8f95a6 calc(100% - var(--rail) * .38), #eef1f6 calc(100% - var(--rail) * .3), #a7adbd) top / 100% var(--bay);
}
.shelf-place {
  position: relative; display: grid; align-content: end; justify-items: center; min-width: 0;
  height: var(--bay); padding: 0 0 var(--rail); border: 0; background: none; font: inherit; color: inherit; cursor: pointer;
}
.shelf-place img { width: 84%; max-width: 138px; height: auto; margin-bottom: -2px; }
.shelf-tag {
  position: absolute; z-index: 1; bottom: 4px; box-sizing: border-box; display: grid; place-items: center;
  max-width: calc(100% - 10px); min-height: 26px; padding: 3px 9px; border-radius: 3px;
  background: var(--tag); color: #2b1a00; box-shadow: 0 1px 0 #0003, 0 3px 6px #0002;
  font-size: 13px; font-weight: 680; line-height: 1.1; text-align: center; text-wrap: balance;
}
.shelf-place[aria-selected="true"] .shelf-tag { background: #c8102e; color: #fff; }
.shelf-place:focus-visible { outline: none; }
.shelf-place:focus-visible .shelf-tag { outline: 3px solid var(--set-ink); outline-offset: 2px; }
.plugins-notes { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); gap: clamp(28px, 6vw, 88px); margin-top: clamp(26px, 3.4vw, 48px); }
.cartridge-panels { display: grid; }
.cartridge-details { grid-area: 1 / 1; min-width: 0; visibility: hidden; }
.cartridge-details.chosen { visibility: visible; }
.cartridge-details:focus-visible { outline: 3px solid var(--set-ink); outline-offset: 10px; border-radius: 4px; }
.cartridge-details h3 { color: inherit; font-size: clamp(27px, 2.7vw, 40px); font-weight: 740; letter-spacing: -.035em; line-height: 1.05; }
.cartridge-details p { margin-top: 12px; color: var(--set-ink); font-size: clamp(17px, 1.45vw, 21px); }
.cartridge-details .cartridge-needs { color: var(--set-soft); font-size: clamp(15px, 1.15vw, 17px); }
.cartridge-details code {
  display: block; width: fit-content; max-width: 100%; box-sizing: border-box; margin-top: 18px; padding: 13px 17px; border-radius: 10px;
  background: #1d1a33; color: #ffe7b3; font: 500 14px/1.5 var(--vp-font-family-mono); overflow-wrap: anywhere;
}
.plugins-links { display: grid; align-content: start; justify-items: start; gap: 4px; }
.plugins-links p { margin-bottom: 8px; font-size: 16px; }
.plugins-links a {
  display: inline-flex; align-items: center; min-height: 44px; font-weight: 660;
  text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px;
}
.plugins-links a:hover { text-decoration-thickness: 4px; }
@media (min-width: 760px) {
  .plugins-heading { grid-template-columns: 7fr 5fr; align-items: end; gap: 6%; }
}
@media (max-width: 759px) {
  .shelf-row { --bay: 164px; --rail: 44px; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .shelf-tag { bottom: 5px; min-height: 34px; padding: 3px 5px; font-size: 12px; }
  .plugins-notes { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 379px) {
  .shelf-tag { max-width: calc(100% - 2px); padding-inline: 2px; }
}
html.dark .plugins { --set: #663800; --set-ink: #fff3da; --set-soft: #f0d49c; }
html.dark .plugins { background: radial-gradient(ellipse 70% 60% at 50% 48%, color-mix(in oklab, var(--set), white 9%), transparent), var(--set); }
</style>
