<script setup lang="ts">
import { computed, type Component } from 'vue';
import TintedLenses from './TintedLenses.vue';

const { src } = defineProps<{ src: string; alt: string }>();

/** Markdown refers to images in `src/assets` by file name. */
const images = import.meta.glob<string>('@/assets/*.webp', { eager: true, import: 'default' });
/** Images shown as a small circle, each with artwork drawn on top. Any other image is shown in full. */
const portraits: Record<string, Component> = { 'levy.webp': TintedLenses };

const url = computed(() => images[`/src/assets/${src}`]);
</script>

<template>
  <div v-if="portraits[src]" class="portrait">
    <img :src="url" :alt="alt" />
    <component :is="portraits[src]" class="overlay" />
  </div>
  <!-- Opens in full size, because details get lost on small screens. -->
  <a v-else :href="url" target="_blank" class="picture"><img :src="url" :alt="alt" /></a>
</template>

<style scoped>
img {
  display: block;
  width: 100%;
}

.portrait {
  position: relative;
  width: var(--image-size);
  height: var(--image-size);
  margin: var(--image-margin, 4px 0);
}

.portrait img {
  height: 100%;
  border-radius: 50%;
}

.overlay {
  position: absolute;
  inset: 0;
}

.picture {
  display: block;
  max-width: 620px;
  margin: 4px 0;
  border: 1px solid var(--line);
}

.picture:hover {
  border-color: var(--accent);
}
</style>
