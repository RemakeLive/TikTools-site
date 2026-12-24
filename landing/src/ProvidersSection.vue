<script setup lang="ts">
import type { DocLocale } from '../../docs/locales.ts';
import { providerContent, providers } from './providers-content.ts';
defineProps<{ locale: DocLocale }>();
</script>

<template>
  <section class="providers" id="providers" aria-labelledby="providers-title">
    <h2 id="providers-title">{{ providerContent[locale].title }}</h2>
    <p>{{ providerContent[locale].lead }}</p>
    <ul>
      <li><a :href="providers.tiktok"><strong>TikTok LIVE</strong><span>{{ providerContent[locale].initial }}</span></a></li>
      <li><a :href="providers.twitch"><strong>Twitch</strong><span>{{ providerContent[locale].available }}</span></a></li>
      <li><a :href="providers.sdk"><strong>{{ providerContent[locale].extensible }}</strong><span>{{ providerContent[locale].sdk }} ↗</span></a></li>
    </ul>
    <p class="providers-note">{{ providerContent[locale].note }}</p>
  </section>
</template>

<style scoped>
.providers { width: var(--page-width); margin-inline: auto; padding-block: clamp(40px, 6vw, 90px); }
.providers p { margin-top: 12px; color: var(--muted); font-size: clamp(16px, 1.25vw, 19px); max-width: 64ch; }
.providers ul { list-style: none; padding: 0; margin: 24px 0 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 12px; }
.providers a { display: grid; gap: 4px; height: 100%; padding: 20px; border: 1px solid var(--line); border-radius: 14px; background: var(--wash); }
.providers strong { font-size: 20px; line-height: 1.25; overflow-wrap: anywhere; }
.providers span { color: var(--muted); font-size: 15px; }
.providers a:hover strong { text-decoration: underline; }
.providers .providers-note { font-size: 15px; }
</style>
