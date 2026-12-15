<script setup lang="ts">
import type { Block } from '@/markdown/parse';

const { number, block } = defineProps<{
  number: number;
  block?: Block;
  /** Marks the line as edited since the page loaded. */
  changed?: boolean;
  current?: boolean;
}>();
</script>

<template>
  <div class="line" :class="{ current, changed }" :data-line="number">
    <span class="number" :class="block?.type === 'heading' && `heading-${block.level}`" aria-hidden="true">
      {{ number }}
    </span>
    <div class="content"><slot /></div>
  </div>
</template>

<style scoped>
.line {
  display: flex;
}

@media (hover: hover) {
  .line:hover {
    background: color-mix(in srgb, var(--hover) 45%, transparent);
  }
}

.line.current {
  background: var(--hover);
}

.number {
  flex: none;
  width: 60px;
  padding-right: 12px;
  border-right: 3px solid transparent;
  color: var(--muted);
  font-variation-settings: var(--mono);
  font-size: 13px;
  line-height: 24px;
  text-align: right;
  user-select: none;
}

.changed .number {
  border-color: var(--green);
}

.current .number {
  color: var(--text);
  line-height: 26px;
}

/* Line numbers share a baseline with the larger heading text. */
.number.heading-1 {
  padding-top: 13px;
}

.number.heading-2 {
  padding-top: 4px;
}

.content {
  flex: 1;
  min-width: 0;
  max-width: 800px;
  min-height: 24px;
  padding: 0 16px 0 calc(16px + var(--line-indent, 0px));
}

@media (max-width: 760px), (max-height: 500px) {
  .number {
    width: 34px;
    padding-right: 6px;
    font-size: 12px;
  }

  .content {
    padding: 0 14px 0 calc(12px + var(--line-indent, 0px));
  }
}
</style>
