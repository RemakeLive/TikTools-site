import { createApp } from 'vue';
import type { DocLocale } from '../../docs/locales.ts';
import LandingShell from './LandingShell.vue';
import '../../docs/.vizepress/theme/common.css';
import '../../docs/.vizepress/theme/app.generated.css';
import '../../design/theme.css';
import './landing.css';

declare global {
  interface Window {
    __TIKTOOLS_LOCALE__?: DocLocale;
  }
}

const locale: DocLocale = window.__TIKTOOLS_LOCALE__ ?? 'en';
createApp(LandingShell, { locale }).mount('#app');
