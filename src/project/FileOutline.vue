<script setup lang="ts">
import { computed } from 'vue';
import { useRevealStore } from '@/editor/useRevealStore';
import { useVisibleLines } from '@/editor/useVisibleLines';
import { useI18n } from '@/i18n';
import { useTabsStore } from '@/tabs/useTabsStore';
import PanelHeader from '@/ui/PanelHeader.vue';
import { outlineOf } from './outline';

const emit = defineEmits<{ navigate: [] }>();

const { t } = useI18n();
const { reveal } = useRevealStore();
const tabs = useTabsStore();
const lines = useVisibleLines(() => tabs.activeFile);

const entries = computed(() => (tabs.activeFile ? outlineOf(tabs.activeFile.kind, lines.value) : []));

function goTo(line: number) {
  reveal(tabs.activeId!, line);
  emit('navigate');
}
</script>

<template>
  <section class="outline">
    <PanelHeader :title="t('outline.title')" />
    <p v-if="!entries.length" class="empty">{{ t('outline.empty') }}</p>
    <ul v-else>
      <li v-for="entry in entries" :key="entry.line">
        <button
          type="button"
          class="entry"
          :style="{ '--depth': entry.depth }"
          @click="goTo(entry.line)"
        >
          <span class="marker" aria-hidden="true">{{ entry.marker }}</span>
          <span class="text" :title="entry.text">{{ entry.text }}</span>
          <span class="line">{{ entry.line }}</span>
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.outline {
  flex: 1;
  min-height: 0;
  overflow: auto;
  border-top: 1px solid var(--line);
}

.empty {
  padding: 2px 12px;
  color: var(--muted);
  line-height: 20px;
}

.entry {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: var(--row-height);
  padding: 0 12px 0 calc(12px + var(--depth) * 12px);
}

.entry:hover {
  background: var(--hover);
}

.marker {
  color: var(--pink);
  font-variation-settings: var(--mono);
}

.text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.line {
  margin-left: auto;
  color: var(--muted);
  font-variation-settings: var(--mono);
}
</style>
