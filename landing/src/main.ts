import { createApp } from 'vue';
import type { DocLocale } from '../../docs/locales.ts';
import LandingPage from './LandingPage.vue';
import '../../docs/.vizepress/theme/style.css';
import '../../docs/.vizepress/theme/common.css';
import '../../docs/.vizepress/theme/app.generated.css';
import './landing.css';

declare global {
  interface Window {
    __TIKTOOLS_LOCALE__?: DocLocale;
  }
}

const locale: DocLocale = window.__TIKTOOLS_LOCALE__ ?? 'en';
createApp(LandingPage, { locale }).mount('#app');
