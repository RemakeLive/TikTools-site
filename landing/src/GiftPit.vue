<script setup lang="ts">
import { useTemplateRef, watch } from 'vue';
import * as sound from './stage/sounds.ts';
import { calm } from './stage/motion.ts';
import { giftIcons } from './gift-pictures.ts';
import heap from './pictures/pile.webp';
import type { GiftKind } from './stage/gifts.ts';
import type { Pit } from './stage/pit.ts';
import type { Stage } from './stage/studio.ts';
import { useStage } from './stage/use-stage.ts';

const props = withDefaults(defineProps<{
  limit?: number;
  opening?: GiftKind[];
  contents?: { kind: GiftKind; count: number };
  size?: number;
  floor?: number;
  bounce?: string;
  closed?: boolean;
  playful?: boolean;
  silent?: boolean;
}>(), { size: 1, floor: 0, bounce: '#ffd9dd' });

const canvas = useTemplateRef('canvas');
let pit: Pit | undefined;
let stage: Stage | undefined;

const onControl = (event: Event): boolean => (event.target as Element).closest('a, button, input, select, label, summary') !== null;

function invite(host: HTMLElement, frame: HTMLElement, pile: Pit, wake: () => void, signal: AbortSignal): void {
  let last: { x: number; y: number } | undefined;
  let travelled = 0;
  let pointer: number | undefined;
  const locate = (event: MouseEvent): { x: number; y: number } => {
    const { left, bottom } = frame.getBoundingClientRect();
    return { x: event.clientX - left, y: bottom - event.clientY };
  };
  const drop = (): void => {
    pile.release();
    host.removeAttribute('data-holding');
    host.removeAttribute('data-reach');
    const captured = pointer;
    pointer = undefined;
    if (captured !== undefined && host.hasPointerCapture(captured)) host.releasePointerCapture(captured);
    wake();
  };
  host.addEventListener('pointermove', (event) => {
    if (calm.value || event.pointerType === 'touch' || (pointer !== undefined && pointer !== event.pointerId)) return;
    const at = locate(event);
    if (host.hasAttribute('data-holding')) {
      if (last) travelled += Math.hypot(at.x - last.x, at.y - last.y);
      pile.drag(at.x, at.y);
      wake();
    } else {
      host.toggleAttribute('data-reach', !onControl(event) && pile.covers(at.x, at.y));
      if (last && pile.stir(at.x, at.y, at.x - last.x, at.y - last.y)) wake();
    }
    last = at;
  }, { signal, passive: true });
  host.addEventListener('pointerdown', (event) => {
    if (calm.value || pointer !== undefined || event.pointerType === 'touch' || event.button !== 0 || onControl(event)) return;
    const at = locate(event);
    if (!pile.grab(at.x, at.y)) return;
    travelled = 0;
    pointer = event.pointerId;
    host.setPointerCapture(event.pointerId);
    host.setAttribute('data-holding', '');
    wake();
  }, { signal });
  const finish = (event: PointerEvent): void => { if (pointer === event.pointerId) drop(); };
  host.addEventListener('pointerup', finish, { signal });
  host.addEventListener('pointercancel', finish, { signal });
  host.addEventListener('lostpointercapture', finish, { signal });
  const stop = watch(calm, (value) => { if (value) { drop(); last = undefined; } });
  signal.addEventListener('abort', () => { stop(); drop(); }, { once: true });
  host.addEventListener('pointerleave', () => { last = undefined; }, { signal });
  host.addEventListener('click', (event) => {
    if (calm.value || onControl(event) || travelled > 6) return;
    const at = locate(event);
    if (pile.pop(at.x, at.y)) wake();
  }, { signal });
}

const { flat } = useStage(canvas, ['gifts'], async ({ packs, canvas: frame, signal, mount }) => {
  const [{ Pit }, { measureShelves }, { hex }] = await Promise.all([import('./stage/pit.ts'), import('./stage/letters.ts'), import('./stage/look.ts')]);
  if (signal.aborted) return;
  const host = frame.parentElement!;
  const pile = pit = new Pit(packs[0]!, { limit: props.limit, floorColor: () => hex(props.bounce) });
  const audible = (x: number, y: number, play: (pan: number) => void) => sound.effect(() => {
    const area = frame.getBoundingClientRect();
    const top = area.bottom - y;
    const left = area.left + x;
    if (top < 0 || top >= innerHeight || left < 0 || left >= innerWidth || area.width <= 0) return;
    play(x / area.width * 2 - 1);
  });
  if (!props.silent) {
    pile.onImpact = (x, y, strength, kind, other, voice) => {
      stage?.contact(() => audible(x, y, pan => sound.materialImpact(kind, other, { strength, pan, voice })));
    };
    pile.onFriction = (x, y, kind, other, slide, roll) => {
      audible(x, y, pan => sound.friction(kind, other, slide, roll, pan));
    };
  }
  stage = mount(pile);
  signal.addEventListener('abort', () => {
    pit = undefined;
    stage = undefined;
  }, { once: true });
  const wake = (): void => stage?.wake();
  const shelves = host.querySelectorAll<HTMLElement>('[data-shelf]');
  const measure = (): void => {
    const area = frame.getBoundingClientRect();
    pile.arrange({ width: area.width, height: area.height }, {
      boxes: measureShelves(shelves, area), floor: props.floor, size: props.size * Math.min(1, .5 + area.width / 2400), closed: props.closed,
    });
    wake();
  };
  measure();
  const sizes = new ResizeObserver(measure);
  for (const element of [frame, ...shelves]) sizes.observe(element);
  signal.addEventListener('abort', () => sizes.disconnect());
  if (props.playful) invite(host, frame, pile, wake, signal);
  if (props.contents) pile.keep(props.contents.kind, props.contents.count);
  if (props.opening) pile.rain(props.opening.slice(0, Math.ceil(frame.clientWidth / 14)), 1.7);
});

watch(() => props.contents, (next) => {
  if (!next || !pit) return;
  pit.keep(next.kind, next.count);
  stage?.wake();
});

defineExpose({
  burst(kind: GiftKind, count: number, from: HTMLElement): void {
    if (!pit || !canvas.value) return;
    const area = canvas.value.getBoundingClientRect();
    const source = from.getBoundingClientRect();
    pit.burst(kind, count, { x: source.left + source.width / 2 - area.left, y: area.bottom - source.top + 20 });
    stage?.wake();
  },
  shake(): void {
    pit?.shake();
    stage?.wake();
  },
});
</script>

<template>
  <canvas v-if="!flat" ref="canvas" class="gift-pit" aria-hidden="true"></canvas>
  <span v-else-if="contents" class="gift-pit loose" aria-hidden="true">
    <img v-for="gift in Math.min(contents.count, limit ?? 20)" :key="gift" :src="giftIcons[contents.kind]" alt="" width="288" height="288" />
  </span>
  <img v-else class="gift-pit heap" :src="heap" alt="" width="1950" height="390" />
</template>

<style scoped>
.gift-pit { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.heap { inset: auto auto 0 50%; width: max(100%, 1100px); max-width: none; height: auto; translate: -50%; }
.loose { display: flex; flex-wrap: wrap-reverse; align-content: flex-start; justify-content: center; padding: 0 5% 2%; }
.loose img { width: 13%; height: auto; margin: 0 -1.4% -3%; }
.loose img:nth-child(3n) { rotate: 24deg; }
.loose img:nth-child(3n + 1) { rotate: -18deg; }
</style>
