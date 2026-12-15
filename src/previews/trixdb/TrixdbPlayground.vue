<script setup lang="ts">
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui';
import { refDebounced } from '@vueuse/core';
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { usePreviewStore } from '@/editor/usePreviewStore';
import { trixdb } from '@/files/trixdb';
import { useI18n } from '@/i18n';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import AppIcon from '@/ui/AppIcon.vue';
import { openEngine, type QueryFailure, type QueryResult } from './engine';
import { examples, type Example } from './examples';
import ExamplePicker from './ExamplePicker.vue';
import ResultTable from './ResultTable.vue';
import SqlEditor from './SqlEditor.vue';
import { tables } from './tables';

const engine = openEngine();
onBeforeUnmount(engine.close);
const isReady = engine.isReady;

const { t } = useI18n();
const preferences = usePreferencesStore();
const previews = usePreviewStore();

const example = shallowRef<Example | null>(examples[0]!);
const original = computed(() => example.value && withNote(example.value));
/** What the visitor typed. Until then, the example follows the page's language. */
const draft = ref<string | null>(null);
const sql = computed({
  get: () => draft.value ?? original.value ?? '',
  set: (value) => (draft.value = value),
});
const isEdited = computed(() => original.value !== null && sql.value !== original.value);

const result = shallowRef<QueryResult | QueryFailure | null>(null);
const rows = computed(() =>
  result.value?.type === 'finished' && result.value.outcome.type === 'rows' ? result.value.outcome : null,
);
const time = computed(() => {
  if (result.value?.type !== 'finished') return null;
  // Browsers round the clock to a tenth of a millisecond, and the query is often faster than that.
  const time = Math.max(result.value.milliseconds, 0.1);
  return new Intl.NumberFormat(preferences.locale, { maximumFractionDigits: 1 }).format(time);
});

const isRunning = ref(false);
/** Most queries finish before anyone could read that they are running. */
const isSlow = refDebounced(isRunning, 200);
/** The run button calls for attention until it was used once. */
const hasRun = ref(false);
const pane = ref<'result' | 'tables'>('result');

function load(next: Example | null, statement: string | null = null) {
  example.value = next;
  draft.value = statement;
  result.value = null;
  pane.value = 'result';
}

function browse(table: string) {
  load(null, `SELECT * FROM ${table.toLowerCase()};`);
  void run();
}

/** The example's SQL, explained in a comment whose lines fit beside the text. */
function withNote({ note, sql }: Example): string {
  const lines = t(note).match(/.{1,48}(?:\s|$)/g) ?? [];
  return [...lines.map((line) => `-- ${line.trim()}`), sql].join('\n');
}

async function run() {
  if (isRunning.value || !sql.value.trim()) return;
  isRunning.value = true;
  hasRun.value = true;
  pane.value = 'result';
  result.value = await engine.run(sql.value);
  isRunning.value = false;
}

// Links in the text load the example they talk about.
watch(
  () => previews.request,
  (request) => {
    const requested = request?.fileId === trixdb.id && examples.find(({ id }) => id === request.topic);
    if (requested) load(requested);
  },
  { immediate: true },
);
</script>

<template>
  <div class="playground">
    <div class="toolbar">
      <ExamplePicker :model-value="example" :examples="examples" @update:model-value="load" />
      <button v-if="isEdited" type="button" class="restore" @click="load(example)">{{ t('trixdb.restore') }}</button>
    </div>

    <SqlEditor v-model="sql" class="sql" :label="t('trixdb.editor')" @run="run" />

    <div class="actions">
      <button type="button" class="run" :class="{ inviting: !hasRun }" :disabled="isRunning || !sql.trim()" @click="run">
        <AppIcon name="run" />{{ t('trixdb.run') }}
      </button>
      <span class="shortcut">{{ t('trixdb.shortcut') }}</span>
    </div>

    <TabsRoot v-model="pane" class="output">
      <TabsList class="panes" :aria-label="t('trixdb.output')">
        <TabsTrigger value="result" class="pane">{{ t('trixdb.result') }}</TabsTrigger>
        <TabsTrigger value="tables" class="pane">{{ t('trixdb.tables') }}</TabsTrigger>
        <span class="count" role="status">
          <span v-if="rows">{{ t('trixdb.rows', { count: rows.rows.length }) }}</span>
          <span v-if="time">{{ t('trixdb.time', { time }) }}</span>
        </span>
      </TabsList>

      <TabsContent value="result" class="content">
        <p v-if="isRunning && isSlow" class="message" role="status">
          {{ t(isReady ? 'trixdb.running' : 'trixdb.loading') }}
        </p>
        <p v-else-if="!result" class="message">{{ t('trixdb.idle') }}</p>
        <template v-else-if="rows">
          <ResultTable :columns="rows.columns" :rows="rows.rows" />
          <p v-if="rows.isTruncated" class="message">{{ t('trixdb.truncated', { count: rows.rows.length }) }}</p>
        </template>
        <p v-else-if="result.type === 'finished'" class="message">
          {{ result.outcome.type === 'changed' ? t('trixdb.changed', { count: result.outcome.count }) : t('trixdb.done') }}
          {{ t('trixdb.clone') }}
        </p>
        <p v-else-if="result.type === 'rejected'" class="message error" role="alert">{{ result.message }}</p>
        <p v-else class="message" role="alert">{{ t(`trixdb.${result.type}`) }}</p>
      </TabsContent>

      <TabsContent value="tables" class="content">
        <p class="message">{{ t('trixdb.scott') }}</p>
        <section v-for="table in tables" :key="table.name" class="table">
          <header>
            <h3>{{ table.name }}</h3>
            <button type="button" class="browse" @click="browse(table.name)">{{ t('trixdb.browse') }}</button>
          </header>
          <ul>
            <li v-for="column in table.columns" :key="column.name">
              {{ column.name }} <span class="type">{{ column.type }}</span>
            </li>
          </ul>
        </section>
      </TabsContent>
    </TabsRoot>
  </div>
</template>

<style scoped>
.playground {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.toolbar {
  flex: none;
  display: flex;
  align-items: center;
  border-bottom: 1px solid var(--line);
  background: var(--side);
}

/* As tall as the query, until it would push the result off screen. */
.sql {
  flex: none;
  max-height: 260px;
}

.actions {
  flex: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-block: 1px solid var(--line);
  background: var(--side);
}

.run {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 20px;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 14px;
  font-weight: 700;
}

.run:disabled {
  opacity: 0.5;
  cursor: default;
}

.run:not(:disabled):hover {
  filter: brightness(1.1);
}

.run:focus-visible {
  outline-offset: 2px;
}

.run.inviting {
  animation: invite 2.4s ease-out infinite;
}

.shortcut {
  color: var(--muted);
  font-size: 12px;
}

.restore {
  height: 32px;
  margin-inline: auto 12px;
  color: var(--blue);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.output {
  flex: 1 0 180px;
  display: flex;
  flex-direction: column;
}

.panes {
  flex: none;
  display: flex;
  align-items: center;
  padding-right: 12px;
  border-bottom: 1px solid var(--line);
}

.pane {
  height: 34px;
  padding: 0 12px;
  color: var(--muted);
}

.pane[data-state='active'] {
  box-shadow: inset 0 -2px var(--accent);
  color: var(--text);
  font-weight: 600;
}

/* Errors point at columns, so spaces and line breaks matter. */
.message.error {
  color: var(--pink);
  font-variation-settings: var(--mono);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.count {
  display: flex;
  gap: 12px;
  margin-left: auto;
  color: var(--muted);
  font-size: 12px;
}

.message {
  padding: 12px;
  color: var(--muted);
  line-height: 19px;
}

.table {
  padding: 4px 12px 12px;
}

.table header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

h3 {
  margin: 0;
  font-size: 13px;
  font-variation-settings: var(--mono);
  font-weight: 700;
}

.browse {
  height: 32px;
  color: var(--blue);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.table ul {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  font-size: 12px;
  font-variation-settings: var(--mono);
}

.type {
  color: var(--peach);
}

@keyframes invite {
  from {
    box-shadow: 0 0 0 0 color-mix(in srgb, var(--accent) 60%, transparent);
  }

  60%,
  to {
    box-shadow: 0 0 0 10px transparent;
  }
}

@media (max-width: 760px), (max-height: 500px) {
  .run {
    flex: 1;
    justify-content: center;
    height: 48px;
    font-size: 16px;
  }

  /* There is no such key on a phone. */
  .shortcut {
    display: none;
  }

  .restore,
  .browse,
  .pane {
    height: 44px;
  }
}
</style>
