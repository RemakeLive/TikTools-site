<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { mountWaves } from '../../design/waves.ts';
import { docCopy, docLocales, type DocLocale } from '../../docs/locales.ts';
import { userGuidePath } from '../../docs/experience/landing/guides.ts';
import IconPause from '../../docs/.vizepress/theme/components/icons/IconPause.vue';
import IconPlay from '../../docs/.vizepress/theme/components/icons/IconPlay.vue';
import IconRefresh from '../../docs/.vizepress/theme/components/icons/IconRefresh.vue';
import { createAlertDraft } from './alert-draft.ts';
import AlertEditor from './AlertEditor.vue';
import { alertKinds, landingContent } from './content.ts';
import DemoCabinet from './DemoCabinet.vue';
import GiftPit from './GiftPit.vue';
import MachineStory from './MachineStory.vue';
import PluginShelf from './PluginShelf.vue';
import PointsExample from './PointsExample.vue';
import ProvidersSection from './ProvidersSection.vue';
import QuestionThread from './QuestionThread.vue';
import RatingPlate from './RatingPlate.vue';
import RecipeBox from './RecipeBox.vue';
import { sectionsContent } from './sections-content.ts';
import { paused, toggleMotion } from './stage/motion.ts';
import * as sound from './stage/sounds.ts';
import type { GiftKind } from './stage/gifts.ts';
import { storyContent } from './story-content.ts';
import StreamAlert from './StreamAlert.vue';
import { withBase } from './vizepress-shim.ts';

const props = defineProps<{ locale: DocLocale }>();
const emit = defineEmits<{ signIn: [] }>();
const base = withBase('/');
const landingBase = import.meta.env.BASE_URL;
const content = computed(() => landingContent[props.locale]);
const sections = computed(() => sectionsContent[props.locale]);
const languageOptions = docLocales.map((value) => ({ value, label: docCopy[value].label }));
const dark = ref(document.documentElement.classList.contains('dark'));

const docsHref = (path: string): string => `${base}${props.locale}/${path}`;
const releasesUrl = 'https://github.com/RemakeLive/TikTools-app/releases';

function changeLocale(value: string): void {
  const home = value === 'en' ? base : `${landingBase}${value}/`;
  window.location.assign(home + window.location.search + window.location.hash);
}

function applyTheme(): void {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('dark', dark.value);
  try {
    localStorage.setItem('tiktools-theme', dark.value ? 'dark' : 'light');
  } catch { /* private mode: theme applies for this visit only */ }
}

const cabinet = ref<InstanceType<typeof DemoCabinet>>();
const menuOpen = ref(false);
const menuButton = ref<HTMLButtonElement>();
const menu = ref<HTMLElement>();
const waveCanvas = ref<HTMLCanvasElement>();
let waves: ReturnType<typeof mountWaves>;

function toggleTheme(event: MouseEvent) {
  if (!document.startViewTransition || paused.value) {
    applyTheme();
    return;
  }
  const button = (event.currentTarget as HTMLButtonElement).getBoundingClientRect();
  const origin = `${button.left + button.width / 2}px ${button.top + button.height / 2}px`;
  document.documentElement.style.setProperty('--theme-origin', origin);
  document.startViewTransition(() => {
    applyTheme();
    return nextTick();
  });
}

onMounted(() => {
  if (waveCanvas.value) waves = mountWaves(waveCanvas.value, paused.value);
});
watch(paused, value => {
  waves?.pause(value);
  if (value) sound.stop();
});

onUnmounted(() => { waves?.dispose(); sound.quiet(); });

const draft = createAlertDraft(content.value);
const heroPit = ref<InstanceType<typeof GiftPit>>();
const heroAlert = ref<HTMLButtonElement>();
const giftOf = { gift: 'rose', follow: 'heart', comment: 'bubble' } as const;
const mixture = ['rose', 'coin', 'heart', 'rose', 'bubble', 'coin', 'rose', 'heart'] as const;
const handful = (count: number): GiftKind[] => Array.from({ length: count }, (_, i) => mixture[i % mixture.length]!);
const heroGifts = handful(46);
const farewellGifts = handful(54);

function nextAlert() {
  draft.kind = alertKinds[(alertKinds.indexOf(draft.kind) + 1) % alertKinds.length]!;
  waves?.pulse();
  sound.alert(draft.kind);
  heroPit.value?.burst(giftOf[draft.kind], 7, heroAlert.value!);
}

async function toggleMenu() {
  menuOpen.value = !menuOpen.value;
  await nextTick();
  if (menuOpen.value) menu.value?.querySelector('a')?.focus();
}

function closeMenu() {
  if (!menuOpen.value) return;
  menuOpen.value = false;
  menuButton.value?.focus();
}

function onMenuFocusOut(event: FocusEvent) {
  const next = event.relatedTarget;
  if (next instanceof Node && next !== menuButton.value && !menu.value?.contains(next)) menuOpen.value = false;
}
</script>

<template>
  <div class="landing">
    <header id="top" class="landing-header" @keydown.esc="closeMenu">
      <a class="landing-header__brand" href="#top" rel="home">TikTools</a>
      <nav ref="menu" id="navigation" class="landing-header__nav landing-links" :class="{ expanded: menuOpen }"
        :aria-label="docCopy[props.locale].navigation" @focusout="onMenuFocusOut" @click="menuOpen = false">
        <a :href="docsHref('')">{{ content.docs }}</a>
        <a href="#features">{{ content.featuresNav }}</a>
        <a href="#demo">{{ docCopy[props.locale].demo }}</a>
        <a :href="docsHref('developer/')">{{ docCopy[props.locale].developer }}</a>
        <button type="button" class="web-entry" aria-haspopup="dialog" @click="cabinet?.signIn()">TikTools web</button>
      </nav>
      <div class="landing-header__tools">
        <button v-if="sound.supported()" type="button" class="landing-sound-toggle"
          :aria-label="storyContent[props.locale].bench.sound" :title="storyContent[props.locale].bench.sound"
          :aria-pressed="sound.soundEnabled.value" :disabled="sound.soundEnabling.value" @click="sound.toggleSound()">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>
            <path v-if="sound.soundEnabled.value" d="M16 8a5 5 0 0 1 0 8m3-11a9 9 0 0 1 0 14"/>
            <path v-else d="m16 9 5 6m0-6-5 6"/>
          </svg>
        </button>
        <label class="language-tool">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg>
          <select class="landing-language" :value="props.locale" :aria-label="docCopy[props.locale].language"
            @change="changeLocale(($event.target as HTMLSelectElement).value)">
            <option v-for="option in languageOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
          </select>
        </label>
        <button type="button" class="landing-theme-toggle"
          :aria-label="dark ? docCopy[props.locale].lightTitle : docCopy[props.locale].darkTitle"
          :title="dark ? docCopy[props.locale].lightTitle : docCopy[props.locale].darkTitle" @click="toggleTheme">
          <svg v-if="dark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M21 14a9.3 9.3 0 0 1-11-11 9.4 9.4 0 1 0 11 11Z"/></svg>
        </button>
        <button ref="menuButton" type="button" class="menu-toggle" :aria-expanded="menuOpen" aria-controls="navigation"
          :aria-label="docCopy[props.locale].mobileMenu" @click="toggleMenu">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="menuOpen ? 'M5 5l14 14M19 5 5 19' : 'M2 6h20M2 12h20M2 18h20'"/></svg>
        </button>
      </div>
    </header>
    <main @click="menuOpen = false">
      <section class="landing-hero">
        <div class="hero-copy">
          <h1 class="ts-title" data-shelf="letters">{{ content.title }} <span>{{ content.accent }}</span></h1>
          <p>{{ content.subtitle }}</p>
          <div class="landing-hero__actions action">
            <a class="ts-button" data-shelf href="#demo"><IconPlay aria-hidden="true" />{{ content.tryDemo }}</a>
            <a class="download-link" data-shelf :href="releasesUrl" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>
              {{ content.download }}
            </a>
          </div>
        </div>
        <div class="signal" :class="{ paused }">
          <canvas ref="waveCanvas" aria-hidden="true"></canvas>
          <button ref="heroAlert" class="alert-replay" type="button" data-shelf @click="nextAlert">
            <StreamAlert :key="draft.kind" v-bind="draft.preview" />
            <span class="replay-caption">
              <IconRefresh aria-hidden="true" />{{ content.nextAlert }}
            </span>
          </button>
        </div>
        <button class="motion-toggle" type="button" data-shelf :aria-label="paused ? docCopy[props.locale].resumeMotion : docCopy[props.locale].pauseMotion"
          :title="paused ? docCopy[props.locale].resumeMotion : docCopy[props.locale].pauseMotion" @click="toggleMotion">
          <IconPlay v-if="paused" aria-hidden="true" /><IconPause v-else aria-hidden="true" />
        </button>
        <div class="counter" aria-hidden="true"></div>
        <GiftPit ref="heroPit" :opening="heroGifts" :floor="29" playful />
      </section>

      <ProvidersSection :locale="props.locale" />
      <MachineStory :content="storyContent[props.locale]" :locale="props.locale" :draft="draft" :guide="(path) => docsHref(`user/${path}`)" />
      <DemoCabinet ref="cabinet" :locale="props.locale" :content="sections.stage" :label="content.showcaseTitle" :docs="docsHref"
        @sign-in="emit('signIn')" />
      <AlertEditor :draft="draft" :content="content" :sound-label="storyContent[props.locale].bench.sound" />
      <PointsExample :viewer="draft.name" :content="content" :sections="sections" :guide="docsHref(`user/${userGuidePath.points}`)" />
      <PluginShelf :content="sections.plugins" :docs="docsHref" />
      <RatingPlate :content="sections.plate" :docs="docsHref" />
      <RecipeBox :content="sections.recipes" :docs="docsHref" :all="content.readDocs" />
      <QuestionThread :title="content.faq" :questions="sections.questions" />
      <section class="landing-cta">
        <h2 data-shelf="letters">{{ content.ctaTitle }}</h2>
        <p>{{ content.ctaText }}</p>
        <div class="action">
          <a class="ts-button" :href="releasesUrl" target="_blank" rel="noreferrer">{{ content.download }}</a>
          <a :href="docsHref('user/installation.html')">{{ content.install }}</a>
        </div>
        <div class="counter" aria-hidden="true"></div>
        <GiftPit :opening="farewellGifts" :floor="29" playful />
      </section>
    </main>

    <footer class="landing-footer">
      <a class="landing-header__brand" href="#top">TikTools</a>
      <nav :aria-label="content.docs">
        <a :href="docsHref('')">{{ content.readDocs }}</a>
        <a :href="docsHref('developer/')">{{ docCopy[props.locale].developer }}</a>
        <a :href="base + 'app/login.html?locale=' + props.locale">TikTools web</a>
        <a :href="docsHref('user/web-app.html')">{{ sections.plate.facts.account.label }}</a>
        <a :href="`${base}docs/`">{{ docCopy[props.locale].language }}</a>
        <a href="https://github.com/RemakeLive/TikTools-app" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
    </footer>
  </div>
</template>
