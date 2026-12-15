<script setup lang="ts">
import { computed } from 'vue';
import { evaluate } from '@/markdown/expressions';
import EditorLine from './EditorLine.vue';

const { number, buffer } = defineProps<{ number: number; buffer: string }>();

/** Splits the raw line into its Markdown marker, text, expression (maybe unfinished) and the rest. */
const segments = computed(() => {
  const marker = /^(#+ |- |!\[|<)/.exec(buffer)?.[0] ?? '';
  const [, text = '', expression = '', rest = ''] = /^([^{]*)(\{[^}]*\}?)?(.*)$/.exec(buffer.slice(marker.length)) ?? [];
  const result = expression.endsWith('}') ? evaluate(expression.slice(1, -1)) : null;
  return { marker, text, expression, result, rest };
});
</script>

<template>
  <EditorLine :number="number" current changed>
    <!-- Screen readers get the finished lines, not every keystroke. -->
    <div class="source" aria-hidden="true">
      <span class="marker">{{ segments.marker }}</span
      ><span>{{ segments.text }}</span
      ><span class="expression">{{ segments.expression }}</span
      ><span v-if="segments.result !== null" class="result">= {{ segments.result }}</span
      ><span>{{ segments.rest }}</span
      ><span class="cursor" />
    </div>
  </EditorLine>
</template>

<style scoped>
.source {
  font-variation-settings: var(--mono);
  font-size: 14px;
  line-height: 26px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.marker {
  color: var(--pink);
}

.expression {
  color: var(--blue);
}

.result {
  display: inline-block;
  margin: 0 4px;
  padding: 0 7px;
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 700;
  line-height: 20px;
  animation: slide-in 0.25s ease-out;
}

.cursor {
  display: inline-block;
  width: 9px;
  height: 19px;
  background: var(--accent);
  vertical-align: -4px;
}

@keyframes slide-in {
  from {
    opacity: 0;
    transform: translateX(-6px);
  }
}
</style>
