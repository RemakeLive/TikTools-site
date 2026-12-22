<script setup lang="ts">
import { mountWaves } from '../../design/waves.ts';
import StreamAlert from './StreamAlert.vue';
import PointsExample from './PointsExample.vue';
import IconRefresh from '../../docs/.vizepress/theme/components/icons/IconRefresh.vue';
import { withBase } from './vizepress-shim.ts';
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { docCopy, docLocales, type DocLocale } from '../../docs/locales.ts';
import { experienceCopy } from '../../docs/experience/copy.ts';
import { landingCopy } from '../../docs/experience/landing/index.ts';
import { userGuidePath } from '../../docs/experience/landing/guides.ts';
import DemoFrame from '../../docs/.vizepress/theme/components/DemoFrame.vue';
import { toolbarCopy } from '../../docs/.vizepress/theme/demo/toolbar-copy.ts';
import type { DemoFrameState, ShowcaseFrameState } from '../../docs/.vizepress/theme/demo/frame-messages.ts';
import { showcaseSteps, type ShowcaseStepId } from '../../docs/.vizepress/theme/demo/catalog.ts';
import { stageTestId } from '../../docs/.vizepress/theme/demo/test-ids.ts';
import IconLayers from '../../docs/.vizepress/theme/components/icons/IconLayers.vue';
import IconEye from '../../docs/.vizepress/theme/components/icons/IconEye.vue';
import IconPlay from '../../docs/.vizepress/theme/components/icons/IconPlay.vue';
import IconPause from '../../docs/.vizepress/theme/components/icons/IconPause.vue';
import IconChat from '../../docs/.vizepress/theme/components/icons/IconChat.vue';
import IconFlow from '../../docs/.vizepress/theme/components/icons/IconFlow.vue';
import IconCoins from '../../docs/.vizepress/theme/components/icons/IconCoins.vue';
import { alertKinds, landingContent, type AlertKind } from './content.ts';

const props = defineProps<{ locale: DocLocale }>();
const base = withBase('/');
const landingBase = import.meta.env.BASE_URL;
const content = computed(() => landingContent[props.locale]);
const copy = computed(() => experienceCopy[props.locale]);
const landing = computed(() => landingCopy[props.locale]);
const player = computed(() => toolbarCopy[props.locale]);
const languageOptions = docLocales.map((value) => ({ value, label: docCopy[value].label }));
const dark = ref(document.documentElement.classList.contains('dark'));

const docsHref = (path: string): string => `${base}${props.locale}/${path}`;
const guideHref = (key: ShowcaseStepId): string => `${docsHref(`user/${userGuidePath[key]}`)}`;
const releasesUrl = 'https://github.com/RemakeLive/TikTools-app/releases';

function changeLocale(value: string): void {
  window.location.href = value === 'en' ? base : `${landingBase}${value}/`;
}

function applyTheme(): void {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('dark', dark.value);
  try {
    localStorage.setItem('tiktools-theme', dark.value ? 'dark' : 'light');
  } catch { /* private mode: theme applies for this visit only */ }
}

const menuOpen = ref(false);
const menuButton = ref<HTMLButtonElement>();
const menu = ref<HTMLElement>();
const waveCanvas = ref<HTMLCanvasElement>();
const paused = ref(false);
let waves: ReturnType<typeof mountWaves>;

function toggleTheme(event: MouseEvent) {
  if (!document.startViewTransition || paused.value || matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
  if (waveCanvas.value) waves = mountWaves(waveCanvas.value);
});
function toggleMotion() {
  paused.value = !paused.value;
  waves?.pause(paused.value);
}

onUnmounted(() => waves?.dispose());

const kind = ref<AlertKind>('gift');
const viewer = ref('Luna');
const displayName = computed(() => viewer.value.trim() || 'Luna');
const roses = ref(5);
const defaults = { gift: content.value.sent, follow: content.value.followMessage, comment: content.value.comment };
const messages = reactive({ ...defaults });
const preview = computed(() => ({
  kind: kind.value,
  name: displayName.value,
  count: roses.value,
  message: messages[kind.value].trim() || defaults[kind.value],
}));
const replay = ref(0);
const pulse = ref(0);

function nextAlert() {
  kind.value = alertKinds[(alertKinds.indexOf(kind.value) + 1) % alertKinds.length]!;
  pulse.value++;
  waves?.pulse();
}

function resetAlert() {
  kind.value = 'gift';
  viewer.value = 'Luna';
  roses.value = 5;
  Object.assign(messages, defaults);
  replay.value++;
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

const steps = showcaseSteps.map((step) => step.id);
const stepIcons: Record<string, unknown> = { feed: IconChat, inspector: IconEye, automation: IconFlow, points: IconCoins };
const tour = ref<InstanceType<typeof DemoFrame> | null>(null);
const showcase = ref<ShowcaseFrameState>({ step: 0, count: showcaseSteps.length, paused: false, done: false });
const activeStep = computed<ShowcaseStepId>(() => steps[Math.min(showcase.value.step, steps.length - 1)]!);
const stepTitle = (step: ShowcaseStepId): string =>
  step === 'feed' ? landing.value.feed : step === 'inspector' ? landing.value.inspector : copy.value.topics[step].title;
const activeText = computed(() =>
  activeStep.value === 'feed' ? landing.value.stageHint : activeStep.value === 'inspector' ? landing.value.inspectorHint : copy.value.topics[activeStep.value].task);
const stepNumber = computed(() => String(showcase.value.step + 1).padStart(2, '0'));
const stepCount = computed(() => String(showcase.value.count).padStart(2, '0'));
function onTourState(state: DemoFrameState): void {
  if (state.showcase) showcase.value = state.showcase;
}
const goto = (index: number): void => {
  tour.value?.command({ action: 'showcase-goto', value: index });
};
const toggleTour = (): void => {
  tour.value?.command({ action: showcase.value.paused ? 'showcase-play' : 'showcase-pause' });
};
</script>

<template>
  <div class="landing">
    <header class="landing-header" @keydown.esc="closeMenu">
      <a class="landing-header__brand" :href="base" rel="home">TikTools</a>
      <nav ref="menu" id="navigation" class="landing-header__nav landing-links" :class="{ expanded: menuOpen }"
        :aria-label="docCopy[props.locale].navigation" @click="menuOpen = false">
        <a :href="docsHref('')">{{ content.docs }}</a>
        <a href="#features">{{ content.featuresNav }}</a>
        <a href="#demo">{{ docCopy[props.locale].demo }}</a>
        <a :href="docsHref('developer/')">{{ docCopy[props.locale].developer }}</a>
        <a href="https://github.com/RemakeLive/TikTools-app" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
      <div class="landing-header__tools">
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
          <h1 class="ts-title">{{ content.title }} <span>{{ content.accent }}</span></h1>
          <p>{{ content.subtitle }}</p>
          <div class="landing-hero__actions action">
            <a class="ts-button" href="#demo"><IconPlay aria-hidden="true" />{{ content.tryDemo }}</a>
            <a class="download-link" :href="releasesUrl" target="_blank" rel="noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/></svg>
              {{ content.download }}
            </a>
          </div>
        </div>
        <div class="signal" :class="{ paused }">
          <canvas ref="waveCanvas" aria-hidden="true"></canvas>
          <div class="signals" :key="pulse" :data-kind="kind" :class="{ burst: pulse > 0 }" aria-hidden="true">
            <i class="chat"></i><i class="heart"></i><i class="heart small"></i><i class="chat small"></i>
          </div>
          <button class="alert-replay" type="button" @click="nextAlert">
            <StreamAlert :key="kind" v-bind="preview" />
            <span class="replay-caption">
              <IconRefresh aria-hidden="true" />{{ content.nextAlert }}
            </span>
          </button>
          <button class="motion-toggle" type="button" :aria-label="paused ? docCopy[props.locale].resumeMotion : docCopy[props.locale].pauseMotion"
            :title="paused ? docCopy[props.locale].resumeMotion : docCopy[props.locale].pauseMotion" @click="toggleMotion">
            <IconPlay v-if="paused" aria-hidden="true" /><IconPause v-else aria-hidden="true" />
          </button>
        </div>
      </section>

      <div class="product-sections">
        <section id="demo" class="landing-showcase" :aria-label="content.showcaseTitle">
          <div class="landing-showcase__heading">
            <div>
              <h2>{{ content.showcaseTitle }}</h2>
              <p>{{ content.showcaseText }}</p>
            </div>
            <div class="landing-showcase__lesson" :key="activeStep">
              <h3>{{ stepTitle(activeStep) }}</h3>
              <p>{{ activeText }}</p>
            </div>
          </div>
          <div class="landing-stage__controls">
            <button
              type="button"
              class="landing-stage__toggle"
              :data-testid="stageTestId.tourToggle"
              :aria-label="showcase.paused ? player.play : player.pause"
              :title="showcase.paused ? player.play : player.pause"
              :aria-pressed="!showcase.paused"
              @click="toggleTour"
            ><IconPlay v-if="showcase.paused" aria-hidden="true" /><IconPause v-else aria-hidden="true" />{{ showcase.paused ? player.play : player.pause }}</button>
            <ol class="landing-stage__steps" :aria-label="copy.interactive">
              <li v-for="(step, index) in steps" :key="step">
                <button
                  type="button"
                  class="landing-stage__step"
                  :aria-current="index === showcase.step ? 'step' : undefined"
                  :data-testid="stageTestId.step(step)"
                  @click="goto(index)"
                ><component :is="stepIcons[step]" aria-hidden="true" /><span>{{ stepTitle(step) }}</span></button>
              </li>
            </ol>
            <span class="landing-stage__context">{{ stepNumber }} / {{ stepCount }} · {{ copy.fictional }}</span>
            <a class="landing-stage__guide" :href="guideHref(activeStep)">{{ copy.readGuide }} <span aria-hidden="true">→</span></a>
          </div>
          <div class="landing-stage__window">
            <div class="landing-stage__bar">
              <span class="landing-stage__brand">TikTools</span>
              <div id="product-stage-tools" class="landing-stage__tools"></div>
            </div>
            <DemoFrame :key="props.locale" ref="tour" scenario="feed" :locale="props.locale" :title="content.showcaseTitle" showcase autoload minimal @state="onTourState" />
          </div>
        </section>

        <section class="example" id="features">
          <div class="example-copy">
            <h2 id="alert-title">{{ content.previewTitle }}</h2>
            <p>{{ content.previewText }}</p>
            <div class="alert-types" role="group" aria-labelledby="alert-title">
              <button v-for="type in alertKinds" :key="type" type="button" :data-kind="type"
                :aria-pressed="kind === type" @click="kind = type">
                {{ content.alertTypes[type] }}
              </button>
            </div>
            <label>{{ content.viewer }}
              <input type="text" v-model="viewer" maxlength="16" placeholder="Luna" />
            </label>
            <label v-if="kind === 'gift'">{{ content.roses }}
              <span aria-hidden="true">{{ roses }}</span>
              <input type="range" v-model.number="roses" :aria-label="content.roses" min="1" max="20"
                :style="{ '--fill': ((roses - 1) / 19) * 100 + '%' }" />
            </label>
            <label v-else>
              {{ kind === 'follow' ? content.welcome : content.alertTypes.comment }}
              <input type="text" v-model="messages[kind]" maxlength="36" :placeholder="defaults[kind]" />
            </label>
            <button class="reset-example" type="button" @click="resetAlert"><IconRefresh aria-hidden="true" />{{ content.reset }}</button>
          </div>
          <button class="sample-scene" type="button" :data-kind="kind" @click="replay++">
            <StreamAlert :key="kind + replay" v-bind="preview" />
            <span class="scene-replay"><IconRefresh aria-hidden="true" />{{ content.replay }}</span>
          </button>
        </section>

        <PointsExample :viewer="displayName" :content="content" :guide="guideHref('points')" />

        <section class="detail-list">
          <h2><a :href="docsHref('user/')">{{ content.featuresTitle }}</a></h2>
          <div>
            <a v-for="(feature, index) in content.features" :key="feature.guide" class="guide-row" :href="docsHref(`user/${feature.guide}`)">
              <component :is="[IconChat, IconFlow, IconLayers][index]" aria-hidden="true" />
              <div><h3>{{ feature.title }}</h3><p>{{ feature.text }}</p></div>
            </a>
          </div>
        </section>
        <section class="detail-list">
          <h2>{{ content.faq }}</h2>
          <div>
            <details><summary>{{ content.demoQuestion }}</summary><p>{{ content.demoAnswer }}</p></details>
            <details><summary>{{ content.obsQuestion }}</summary><p>{{ content.obsAnswer }}</p></details>
          </div>
        </section>
        <section class="developer-links">
          <div><h2>{{ content.build }}</h2><p>{{ content.buildText }}</p></div>
          <a :href="docsHref('developer/')">{{ docCopy[props.locale].developer }}</a>
          <a :href="docsHref('developer/plugins/quickstart.html')">{{ copy.readGuide }}</a>
        </section>
      </div>
      <section class="landing-cta">
        <h2>{{ content.ctaTitle }}</h2>
        <p>{{ content.ctaText }}</p>
        <div class="action">
          <a class="ts-button" :href="releasesUrl" target="_blank" rel="noreferrer">{{ content.download }}</a>
          <a :href="docsHref('user/installation.html')">{{ content.install }}</a>
        </div>
      </section>
    </main>

    <footer class="landing-footer">
      <a class="landing-header__brand" :href="base">TikTools</a>
      <span>
        <a :href="docsHref('')">{{ content.readDocs }}</a>
        · <a :href="`${base}docs/`">{{ docCopy[props.locale].language }}</a>
        · <a href="https://github.com/RemakeLive/TikTools-app" target="_blank" rel="noreferrer">GitHub</a>
      </span>
    </footer>
  </div>
</template>
