<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, useTemplateRef, watch } from 'vue';
import type { AlertDraft } from './alert-draft.ts';
import { alertKinds, type AlertKind } from './content.ts';
import { giftPictures } from './gift-pictures.ts';
import type { StoryContent } from './story-content.ts';
import { reduced } from './stage/motion.ts';
import type { Machine, Outcome } from './stage/machine.ts';
import type { GiftKind } from './stage/gifts.ts';
import type { Stage } from './stage/studio.ts';
import { useStage } from './stage/use-stage.ts';

const pictures = import.meta.glob<string>('./pictures/story/*.webp', { eager: true, import: 'default' });
const stills = ['rose', 'horn', 'gears', 'bell', 'television', 'tray', 'machine'].map((name) => pictures[`./pictures/story/${name}.webp`]);

const props = defineProps<{
  content: StoryContent;
  locale: string;
  draft: AlertDraft;
  guide: (path: string) => string;
}>();

const section = useTemplateRef('section');
const canvas = useTemplateRef('canvas');
const active = ref(0);
const night = ref(0);
const giftOf: Record<AlertKind, GiftKind> = { gift: 'rose', follow: 'heart', comment: 'bubble' };
const tones: Record<AlertKind, [string, string]> = { gift: ['#ff3f6b', '#5b1aa8'], follow: ['#ff7a45', '#c9155f'], comment: ['#16c7c1', '#1b4fae'] };

const rule = reactive({ event: 'gift' as AlertKind, bell: true, screen: true, coins: true, wait: 3 });
const waits = [0, 3, 10];
const rest = ref(0);
const points = ref(0);
const outcome = ref<'ready' | 'ran' | 'idle' | 'resting'>('ready');
const loud = ref(false);
const status = computed(() => {
  const { status: copy, results } = props.content.bench;
  if (outcome.value === 'resting') return copy.resting.replace('{seconds}', String(rest.value));
  if (outcome.value !== 'ran') return copy[outcome.value];
  const done = [rule.bell && results.bell, rule.screen && results.screen, rule.coins && results.coins.replace('{points}', String(points.value))]
    .filter((result): result is string => Boolean(result));
  const arrived = props.content.bench.arrived[rule.event].replace('{name}', props.draft.name);
  return props.content.bench.report.replace('{arrived}', arrived).replace('{results}', new Intl.ListFormat(props.locale, { type: 'conjunction' }).format(done));
});

let machine: Machine | undefined;
let stage: Stage | undefined;
let countdown: ReturnType<typeof setInterval> | undefined;
let repaint: (() => Promise<void>) | undefined;

const { flat: unavailable } = useStage(canvas, ['machine', 'gifts'], async ({ studio, packs, signal, mount }) => {
  const [{ Machine }, pictures, sounds] = await Promise.all([import('./stage/machine.ts'), import('./stage/pictures.ts'), import('./stage/sounds.ts')]);
  if (signal.aborted) return;
  const toy = new Machine(packs[0]!, packs[1]!);
  toy.label = { texture: studio.renderer.picture(pictures.cartridgeLabel('brand', '#ffbf3a', 'TikTools')), ...Machine.labelMap };
  let screen: WebGLTexture | undefined;
  repaint = async () => {
    const { event } = rule;
    const { name, messages, roses } = props.draft;
    const icon = new Image();
    icon.src = giftPictures[event];
    await icon.decode();
    screen = studio.renderer.picture(pictures.broadcast({
      name, message: messages[event], count: event === 'gift' ? roses : undefined, icon, tone: tones[event],
    }), screen);
    toy.screen = { texture: screen, ...Machine.screenMap };
    stage?.wake();
  };
  await repaint();
  if (signal.aborted) return;
  toy.onNight = (value) => { night.value = Math.round(value * 100) / 100; };
  toy.onRing = () => loud.value && sounds.ring();
  toy.onPour = () => loud.value && sounds.clink();
  toy.onSwallow = () => loud.value && sounds.gulp();
  machine = toy;
  stage = mount(toy);
  wind();
  follow();
  toy.jump();
}, '120% 0%');
const flat = computed(() => unavailable.value || reduced.value);

function follow(): void {
  const steps = [...section.value!.querySelectorAll<HTMLElement>('.story-step')];
  const covered = innerWidth < 900 && !flat.value ? canvas.value?.clientHeight ?? 0 : 0;
  const middle = (covered + innerHeight) / 2;
  const centers = steps.map((step) => {
    const { top, height } = step.getBoundingClientRect();
    return top + height / 2 - middle;
  });
  const next = centers.findIndex((center) => center > 0);
  const at = next === 0 ? -centers[0]! / innerHeight
    : next < 0 ? steps.length - 1
    : next - centers[next]! / (centers[next]! - centers[next - 1]!);
  active.value = Math.max(0, Math.round(at));
  if (!machine) return;
  machine.target = Math.max(-1, at);
  stage?.wake();
}

function wind(): void {
  if (!machine) return;
  machine.rest = rest.value || rule.wait;
  stage?.wake();
}

function lean(event: PointerEvent): void {
  if (!machine || event.pointerType === 'touch') return;
  machine.lean(event.clientX / innerWidth * 2 - 1, event.clientY / innerHeight * 2 - 1);
  stage?.wake();
}

function send(): void {
  const act: Outcome | null = rest.value > 0 ? null : { bell: rule.bell, screen: rule.screen, coins: rule.coins };
  machine?.throw(giftOf[rule.event], act);
  stage?.wake();
  if (!act) {
    outcome.value = 'resting';
    return;
  }
  if (rule.coins) points.value += 10;
  outcome.value = rule.bell || rule.screen || rule.coins ? 'ran' : 'idle';
  rest.value = rule.wait;
  clearInterval(countdown);
  if (rule.wait) {
    countdown = setInterval(() => {
      if (--rest.value > 0) return;
      clearInterval(countdown);
      if (outcome.value === 'resting') outcome.value = 'ready';
    }, 1000);
  }
}

const listening = new AbortController();
onMounted(() => {
  const { signal } = listening;
  addEventListener('scroll', follow, { signal, passive: true });
  addEventListener('resize', follow, { signal, passive: true });
  section.value!.addEventListener('pointermove', lean, { signal, passive: true });
  follow();
});
onUnmounted(() => {
  listening.abort();
  clearInterval(countdown);
});
watch(() => [rule.event, props.draft.name, props.draft.messages, props.draft.roses], () => void repaint?.(), { deep: true });
watch(flat, () => void nextTick(follow));
watch([rest, () => rule.wait], wind);
</script>

<template>
  <section ref="section" class="story" :data-mode="flat ? 'flat' : 'live'" :data-night="night > .5 || undefined" :style="{ '--night': night }">
    <div v-if="!flat" class="story-stage" aria-hidden="true"><canvas ref="canvas"></canvas></div>
    <div class="story-steps">
      <article class="story-step" :data-active="active === 0 || undefined">
        <div class="story-text">
          <h2>{{ content.title }}</h2>
          <p>{{ content.lead }}</p>
          <a class="story-skip" href="#demo">{{ content.skip }}</a>
        </div>
        <img v-if="flat" class="story-still" :src="stills[0]" alt="" width="1000" height="1000" loading="lazy" />
      </article>
      <article v-for="(stop, index) in content.stops" :key="stop.title" class="story-step" :data-side="index > 0 ? 'end' : undefined" :data-active="active === index + 1 || undefined">
        <div class="story-text">
          <h3>{{ stop.title }}</h3>
          <p>{{ stop.text }}</p>
          <a :href="guide(stop.guide)">{{ stop.link }}</a>
        </div>
        <img v-if="flat" class="story-still" :src="stills[index + 1]" alt="" width="1000" height="1000" loading="lazy" />
      </article>
      <article class="story-step story-bench" :data-active="active === content.stops.length + 1 || undefined">
        <form class="bench" @submit.prevent="send">
          <h3>{{ content.bench.title }}</h3>
          <fieldset>
            <legend>{{ content.bench.when }}</legend>
            <div class="bench-events">
              <label v-for="kind in alertKinds" :key="kind">
                <input v-model="rule.event" type="radio" name="event" :value="kind" />
                <img :src="giftPictures[kind]" alt="" width="256" height="256" />{{ content.bench.events[kind] }}
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend>{{ content.bench.then }}</legend>
            <label v-for="action in (['bell', 'screen', 'coins'] as const)" :key="action" class="bench-switch">
              <input v-model="rule[action]" type="checkbox" role="switch" />{{ content.bench.actions[action] }}
            </label>
          </fieldset>
          <fieldset>
            <legend>{{ content.bench.wait }}</legend>
            <div class="bench-waits">
              <label v-for="seconds in waits" :key="seconds"><input v-model="rule.wait" type="radio" name="wait" :value="seconds" />{{ seconds }} s</label>
            </div>
          </fieldset>
          <div class="bench-go">
            <button type="submit">{{ content.bench.throw[rule.event] }}</button>
            <button type="button" class="bench-sound" :aria-pressed="loud" @click="loud = !loud">{{ content.bench.sound }}</button>
          </div>
          <output aria-live="polite">{{ status }}</output>
        </form>
        <img v-if="flat" class="story-still" :src="stills[content.stops.length + 1]" alt="" width="1000" height="1000" loading="lazy" />
      </article>
    </div>
  </section>
</template>

<style scoped src="./story.css"></style>
