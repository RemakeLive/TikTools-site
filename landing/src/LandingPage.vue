<script setup lang="ts">
import { computed, ref } from 'vue';
import { docCopy, docLocales, type DocLocale } from '../../docs/locales.ts';
import { experienceCopy } from '../../docs/experience/copy.ts';
import { landingCopy } from '../../docs/experience/landing/index.ts';
import { userGuidePath } from '../../docs/experience/landing/guides.ts';
import { siteConfig } from '../../scripts/lib/site-config.ts';
import DemoFrame from '../../docs/.vizepress/theme/components/DemoFrame.vue';
import { toolbarCopy } from '../../docs/.vizepress/theme/demo/toolbar-copy.ts';
import type { DemoFrameState, ShowcaseFrameState } from '../../docs/.vizepress/theme/demo/frame-messages.ts';
import { showcaseSteps, type ShowcaseStepId } from '../../docs/.vizepress/theme/demo/catalog.ts';
import { stageTestId } from '../../docs/.vizepress/theme/demo/test-ids.ts';
import IconEye from '../../docs/.vizepress/theme/components/icons/IconEye.vue';
import IconPlay from '../../docs/.vizepress/theme/components/icons/IconPlay.vue';
import IconPause from '../../docs/.vizepress/theme/components/icons/IconPause.vue';
import IconChat from '../../docs/.vizepress/theme/components/icons/IconChat.vue';
import IconFlow from '../../docs/.vizepress/theme/components/icons/IconFlow.vue';
import IconCoins from '../../docs/.vizepress/theme/components/icons/IconCoins.vue';
import { landingContent } from './content.ts';

const props = defineProps<{ locale: DocLocale }>();
const base = siteConfig().base;
const landingBase = `${base}landing/`;
const content = computed(() => landingContent[props.locale] ?? landingContent.en!);
const copy = computed(() => experienceCopy[props.locale]);
const landing = computed(() => landingCopy[props.locale]);
const player = computed(() => toolbarCopy[props.locale]);
const languageOptions = docLocales.map((value) => ({ value, label: docCopy[value].label }));
const dark = ref(document.documentElement.classList.contains('dark'));

const docsHref = (path: string): string => `${base}${props.locale}/${path}`;
const guideHref = (key: ShowcaseStepId): string => `${docsHref(`user/${userGuidePath[key]}`)}`;
const releasesUrl = 'https://github.com/RemakeLive/TikTools-app/releases';

function changeLocale(value: string): void {
  window.location.href = `${landingBase}${value}/`;
}

function toggleTheme(): void {
  dark.value = !dark.value;
  document.documentElement.classList.toggle('dark', dark.value);
  try {
    localStorage.setItem('tiktools-theme', dark.value ? 'dark' : 'light');
  } catch { /* private mode: theme applies for this visit only */ }
}

// Showcase stage (the demo section that used to live on the docs home).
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
    <header class="landing-header">
      <a class="landing-header__brand" :href="landingBase">TikTools</a>
      <nav class="landing-header__nav" :aria-label="docCopy[props.locale].navigation">
        <a :href="docsHref('user/')">{{ docCopy[props.locale].user }}</a>
        <a :href="docsHref('developer/')">{{ docCopy[props.locale].developer }}</a>
        <a :href="`${base}demo/`">{{ docCopy[props.locale].demo }}</a>
        <a href="https://github.com/RemakeLive/TikTools-app" target="_blank" rel="noreferrer">GitHub</a>
      </nav>
      <div class="landing-header__tools">
        <select
          class="landing-language"
          :value="props.locale"
          :aria-label="docCopy[props.locale].language"
          @change="changeLocale(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="option in languageOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
        <button
          type="button"
          class="landing-theme-toggle"
          :aria-label="dark ? docCopy[props.locale].lightTitle : docCopy[props.locale].darkTitle"
          :title="dark ? docCopy[props.locale].lightTitle : docCopy[props.locale].darkTitle"
          @click="toggleTheme"
        >
          <span aria-hidden="true">{{ dark ? '☀' : '☾' }}</span>
        </button>
      </div>
    </header>

    <main>
      <section class="landing-hero">
        <p class="landing-hero__eyebrow">{{ content.eyebrow }}</p>
        <h1>{{ content.title }}</h1>
        <p class="landing-hero__subtitle">{{ content.subtitle }}</p>
        <div class="landing-hero__actions">
          <a class="landing-button landing-button--primary" href="#demo">{{ content.tryDemo }}</a>
          <a class="landing-button" :href="releasesUrl" target="_blank" rel="noreferrer">{{ content.download }}</a>
          <a class="landing-button landing-button--ghost" :href="docsHref('')">{{ content.readDocs }}</a>
          <a class="landing-button landing-button--ghost" :href="docsHref('developer/')">{{ docCopy[props.locale].developer }}</a>
        </div>
      </section>

      <section class="landing-features" :aria-label="content.featuresTitle">
        <h2>{{ content.featuresTitle }}</h2>
        <div class="landing-features__grid">
          <a v-for="feature in content.features" :key="feature.guide" class="landing-feature" :href="docsHref(`user/${feature.guide}`)">
            <h3>{{ feature.title }}</h3>
            <p>{{ feature.text }}</p>
          </a>
        </div>
      </section>

      <section id="demo" class="landing-showcase" :aria-label="content.showcaseTitle">
        <div class="landing-showcase__heading">
          <div>
            <h2>{{ content.showcaseTitle }}</h2>
            <p>{{ content.showcaseText }}</p>
          </div>
          <div class="landing-showcase__lesson">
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
          ><IconPlay v-if="showcase.paused" /><IconPause v-else /></button>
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
            <span class="landing-stage__brand">TikTools<small>demo:showcase</small></span>
            <div id="product-stage-tools" class="landing-stage__tools"></div>
          </div>
          <DemoFrame :key="props.locale" ref="tour" scenario="feed" :locale="props.locale" :title="content.showcaseTitle" showcase autoload minimal @state="onTourState" />
        </div>
      </section>

      <section class="landing-cta">
        <h2>{{ content.ctaTitle }}</h2>
        <p>{{ content.ctaText }}</p>
        <div class="landing-hero__actions">
          <a class="landing-button landing-button--primary" :href="releasesUrl" target="_blank" rel="noreferrer">{{ content.download }}</a>
          <a class="landing-button" :href="docsHref('user/installation.html')">{{ content.readDocs }}</a>
        </div>
      </section>
    </main>

    <footer class="landing-footer">
      <span>TikTools</span>
      <span>
        <a :href="docsHref('')">{{ content.readDocs }}</a>
        · <a href="https://github.com/RemakeLive/TikTools-app" target="_blank" rel="noreferrer">GitHub</a>
      </span>
    </footer>
  </div>
</template>
