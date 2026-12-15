<script setup lang="ts">
import { computed } from 'vue';
import { parseLine, type Block } from '@/markdown/parse';

const { lines } = defineProps<{ lines: string[] }>();

/** Bars taller than one text line, roughly in proportion to what they stand for. */
const heights: Partial<Record<Block['type'], number>> = { heading: 5, image: 22, embed: 26 };

const bars = computed(() =>
  lines.map((line) => {
    const { type } = parseLine(line);
    return { type, width: `${Math.min(100, line.length * 1.1)}%`, height: `${heights[type] ?? 3}px` };
  }),
);
</script>

<template>
  <div class="minimap" aria-hidden="true">
    <div
      v-for="(bar, index) in bars"
      :key="index"
      class="bar"
      :class="bar.type"
      :style="{ width: bar.width, height: bar.height }"
    />
  </div>
</template>

<style scoped>
.minimap {
  flex: none;
  width: 92px;
  padding: 14px 10px;
  border-left: 1px solid var(--line);
  overflow: hidden;
}

.bar {
  margin-bottom: 3px;
  background: var(--muted);
  opacity: 0.6;
}

.bar.heading {
  background: var(--accent);
}

.bar.image,
.bar.embed {
  background: var(--line);
}

@media (max-width: 760px), (max-height: 500px) {
  .minimap {
    display: none;
  }
}
</style>
