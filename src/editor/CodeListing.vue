<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import CodeTokens from '@/code/CodeTokens.vue';
import { highlight } from '@/code/highlight';
import type { CodeFile } from '@/files';
import EditorLine from './EditorLine.vue';
import { useReveal } from './useRevealStore';

const { file } = defineProps<{ file: CodeFile }>();

const scroller = useTemplateRef('scroller');
const lines = computed(() => highlight(file.source, file.language));
useReveal(() => file, scroller);
</script>

<template>
  <div ref="scroller" class="scroller">
    <div class="lines">
      <EditorLine v-for="(tokens, index) in lines" :key="index" :number="index + 1">
        <code><CodeTokens :tokens="tokens" /></code>
      </EditorLine>
    </div>
  </div>
</template>

<style scoped>
.scroller {
  height: 100%;
  overflow: auto;
  padding: 10px 0 16px;
}

/* As wide as the longest line, so highlighted rows do not stop halfway when scrolling sideways. */
.lines {
  width: max-content;
  min-width: 100%;
}

code {
  font-family: inherit;
  font-size: 13px;
  font-variation-settings: var(--mono);
  line-height: 24px;
  white-space: pre;
}
</style>
