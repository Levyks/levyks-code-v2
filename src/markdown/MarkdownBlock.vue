<script setup lang="ts">
import { embeds } from './embeds';
import InlineContent from './InlineContent.vue';
import MarkdownImage from './MarkdownImage.vue';
import type { Block } from './parse';

defineProps<{
  block: Block;
  /** Plays the change from typed source to rendered text when the block appears. */
  settle?: boolean;
}>();
</script>

<template>
  <div class="block" :class="{ settle }">
    <h1 v-if="block.type === 'heading' && block.level === 1">{{ block.text }}</h1>
    <h2 v-else-if="block.type === 'heading'">{{ block.text }}</h2>
    <p v-else-if="block.type === 'paragraph'"><InlineContent :nodes="block.children" /></p>
    <p v-else-if="block.type === 'listItem'" class="list-item"><InlineContent :nodes="block.children" /></p>
    <MarkdownImage v-else-if="block.type === 'image'" :src="block.src" :alt="block.alt" />
    <component :is="embeds[block.name]" v-else-if="block.type === 'embed'" />
  </div>
</template>

<style scoped>
.block {
  font-variation-settings: var(--casual);
  font-size: 15px;
  line-height: 24px;
}

h1 {
  font-size: 34px;
  font-weight: 900;
  line-height: 48px;
}

h2 {
  font-size: 20px;
  font-weight: 800;
  line-height: 32px;
}

@media (max-width: 760px), (max-height: 500px) {
  h1 {
    font-size: 26px;
    line-height: 36px;
  }
}

.list-item {
  position: relative;
  padding-left: 22px;
}

.list-item::before {
  content: '';
  position: absolute;
  left: 4px;
  top: 9px;
  width: 6px;
  height: 6px;
  background: var(--accent);
  transform: rotate(45deg);
}

.settle > :is(h1, h2, p) {
  animation: settle 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

/* Recursive is one variable font, so mono source text can morph into casual sans. */
@keyframes settle {
  from {
    font-size: 14px;
    font-weight: 400;
    font-variation-settings: 'MONO' 1, 'CASL' 0;
  }
}
</style>
