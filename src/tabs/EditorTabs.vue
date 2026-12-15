<script setup lang="ts">
import { TabsList } from 'reka-ui';
import { nextTick, onMounted, ref, useTemplateRef, watch } from 'vue';
import type { FileId } from '@/files';
import { useI18n } from '@/i18n';
import { useIsCompact } from '@/ui/useIsCompact';
import EditorTab from './EditorTab.vue';
import { useTabsStore } from './useTabsStore';

const { t } = useI18n();
const isCompact = useIsCompact();
const tabs = useTabsStore();
const strip = useTemplateRef('strip');
const draggedId = ref<FileId | null>(null);

function drop(index: number) {
  if (draggedId.value) tabs.move(draggedId.value, index);
  draggedId.value = null;
}

function activeTab() {
  return strip.value?.querySelector<HTMLElement>('[role="tab"][data-state="active"]');
}

/** Closing with the keyboard would otherwise drop focus back to the top of the page. */
async function closeFromKeyboard(id: FileId) {
  tabs.close(id);
  await nextTick();
  activeTab()?.focus();
}

/** The strip scrolls when there are more tabs than space, which is soon on a phone. */
function revealActiveTab() {
  activeTab()?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

onMounted(revealActiveTab);
watch(() => tabs.activeId, revealActiveTab, { flush: 'post' });
</script>

<template>
  <div v-show="tabs.openFiles.length || !isCompact" ref="strip" class="strip">
    <TabsList class="list" :aria-label="t('tabs.label')">
      <EditorTab
        v-for="(file, index) in tabs.openFiles"
        :key="file.id"
        :file="file"
        :index="index"
        :drop-target="draggedId !== null && draggedId !== file.id"
        @close-from-keyboard="closeFromKeyboard(file.id)"
        @drag-start="draggedId = file.id"
        @drag-end="draggedId = null"
        @drop="drop(index)"
      />
    </TabsList>
  </div>
</template>

<style scoped>
.strip {
  flex: none;
  height: 37px;
  border-bottom: 1px solid var(--line);
  background: var(--side);
  overflow-x: auto;
  scrollbar-width: none;
}

.list {
  display: flex;
  height: 100%;
}

@media (max-width: 760px), (max-height: 500px) {
  .strip {
    height: 45px;
  }
}
</style>
