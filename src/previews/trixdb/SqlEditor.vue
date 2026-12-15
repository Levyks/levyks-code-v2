<script setup lang="ts">
import { computed } from 'vue';
import CodeTokens from '@/code/CodeTokens.vue';
import { highlight } from '@/code/highlight';

defineProps<{ label: string }>();
const emit = defineEmits<{ run: [] }>();
const sql = defineModel<string>({ required: true });

const lines = computed(() => {
  const highlighted = highlight(sql.value, 'sql');
  // Highlighting ignores blank lines at the end, but the cursor can be there.
  return sql.value.split('\n').map((_, index) => highlighted[index] ?? []);
});
</script>

<template>
  <div class="editor">
    <div class="numbers" aria-hidden="true">
      <div v-for="(_, index) in lines" :key="index">{{ index + 1 }}</div>
    </div>
    <!-- The textarea is transparent, and sits exactly on top of a colored copy of its text. -->
    <div class="code">
      <pre aria-hidden="true"><div v-for="(tokens, index) in lines" :key="index" class="line"><CodeTokens :tokens="tokens" /></div></pre>
      <textarea
        v-model="sql"
        :aria-label="label"
        wrap="off"
        spellcheck="false"
        autocapitalize="off"
        autocomplete="off"
        @keydown.ctrl.enter.prevent="emit('run')"
        @keydown.meta.enter.prevent="emit('run')"
      />
    </div>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  overflow: auto;
  padding: 10px 0;
  background: var(--background);
  font-size: 13px;
  font-variation-settings: var(--mono);
  line-height: 22px;
}

.editor:focus-within {
  box-shadow: inset 0 0 0 1px var(--accent);
}

.numbers {
  flex: none;
  width: 42px;
  padding-right: 12px;
  color: var(--muted);
  text-align: right;
  user-select: none;
}

.code {
  flex: 1;
  display: grid;
  min-width: max-content;
}

pre,
textarea {
  grid-area: 1 / 1;
  margin: 0;
  padding: 0 16px 0 0;
  border: 0;
  font: inherit;
  font-variation-settings: inherit;
  white-space: pre;
}

.line {
  min-height: 22px;
}

textarea {
  resize: none;
  overflow: hidden;
  outline: none;
  background: none;
  color: transparent;
  caret-color: var(--accent);
}

textarea::selection {
  background: color-mix(in srgb, var(--accent) 35%, transparent);
}

@media (max-width: 760px), (max-height: 500px) {
  .editor {
    /* iOS zooms into fields with smaller text, and never zooms back out. */
    font-size: 16px;
    line-height: 24px;
  }

  .line {
    min-height: 24px;
  }

  .numbers {
    width: 34px;
    padding-right: 8px;
  }
}
</style>
