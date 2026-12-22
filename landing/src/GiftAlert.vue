<script setup lang="ts">
import rose from './rose.svg';

defineProps<{ name: string; message: string; count: number }>();
</script>

<template>
  <span class="gift-alert">
    <img :src="rose" alt="" width="76" height="76" />
    <span class="gift-caption"><b>{{ name }}</b>{{ message }}</span>
    <strong :key="count">×{{ count }}</strong>
  </span>
</template>

<style scoped>
.gift-alert {
  display: inline-flex;
  align-items: center;
  gap: .8em;
  padding: .78em 1.35em .78em .8em;
  color: white;
  background: linear-gradient(115deg, #302d41, #161625 65%, #30223b);
  border-radius: 3.4em;
  box-shadow: inset 0 2px 2px #ffffff40, 0 14px 32px -10px #1a143853, 0 3px 6px -2px #19163a36;
  line-height: 1.32;
}
.gift-alert img { width: 3.7em; height: 3.7em; filter: drop-shadow(0 4px 4px #0f102263); }
.gift-caption { display: grid; text-align: left; font-weight: 440; white-space: nowrap; color: #f6edf5; }
.gift-caption b { color: #fff; font-size: 1.27em; font-weight: 660; max-width: 6em; overflow: hidden; text-overflow: ellipsis; }
.gift-alert strong { font-size: 2.1em; letter-spacing: -.055em; transform: skew(-10deg); color: #ffd775; text-shadow: 0 2px #b95e32; }
@media (prefers-reduced-motion: no-preference) {
  .gift-alert strong { animation: tally .38s ease-out; }
  @keyframes tally { 55% { transform: scale(1.25) skew(-10deg); } }
}
</style>
