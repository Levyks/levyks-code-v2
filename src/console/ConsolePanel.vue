<script setup lang="ts">
import { nextTick, useTemplateRef, watch } from 'vue';
import { useI18n } from '@/i18n';
import AppIcon from '@/ui/AppIcon.vue';
import PanelHeader from '@/ui/PanelHeader.vue';
import { useLayoutStore } from '@/workbench/useLayoutStore';
import { useConsoleStore } from './useConsoleStore';

const { t } = useI18n();
const layout = useLayoutStore();
const output = useConsoleStore();
const log = useTemplateRef('log');

watch(
  () => output.entries.length,
  async () => {
    await nextTick();
    log.value?.scrollTo({ top: log.value.scrollHeight });
  },
);
</script>

<template>
  <section class="console" :aria-label="t('console.title')">
    <PanelHeader :title="t('console.title')">
      <button type="button" class="hide" :aria-label="t('console.hide')" @click="layout.togglePanel">
        <AppIcon name="minimize" :size="12" />
      </button>
    </PanelHeader>
    <div ref="log" class="log" role="log">
      <div v-for="(entry, index) in output.entries" :key="index" :class="entry.type">
        <span v-if="entry.type === 'command'" class="prompt">levyks ~ </span
        >{{ entry.type === 'info' ? t(entry.message) : entry.text }}
      </div>
      <div aria-hidden="true"><span class="prompt">levyks ~ </span><span class="cursor" /></div>
    </div>
  </section>
</template>

<style scoped>
.console {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.hide {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
}

.hide:hover {
  background: var(--hover);
}

.log {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 0 12px 10px;
  font-variation-settings: var(--mono);
  line-height: 21px;
  white-space: pre-wrap;
}

.info {
  color: var(--muted);
}

.result {
  color: var(--blue);
}

.prompt {
  color: var(--accent);
}

.cursor {
  display: inline-block;
  width: 8px;
  height: 15px;
  background: var(--text);
  vertical-align: -3px;
  animation: blink 1.1s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
