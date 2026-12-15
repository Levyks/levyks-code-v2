<script setup lang="ts">
import { SplitterGroup, SplitterPanel, SplitterResizeHandle } from 'reka-ui';
import { computed } from 'vue';
import type { PreviewSource, WorkspaceFile } from '@/files';
import { useI18n } from '@/i18n';
import ChoiceGroup from '@/ui/ChoiceGroup.vue';
import { useIsCompact } from '@/ui/useIsCompact';
import FilePreview from './FilePreview.vue';
import PreviewLinks from './PreviewLinks.vue';
import { usePreviewStore, type PreviewSide } from './usePreviewStore';

const { file, preview } = defineProps<{ file: WorkspaceFile; preview: PreviewSource }>();

const { t } = useI18n();
const isCompact = useIsCompact();
const previews = usePreviewStore();

/** Text is there to be read first. Code makes more sense after seeing what it does. */
const initialSide = computed<PreviewSide>(() => (file.kind === 'markdown' ? 'source' : 'preview'));
const side = computed({
  get: () => previews.sides[file.id] ?? initialSide.value,
  set: (value) => previews.showSide(file.id, value),
});
const sides = computed(() => {
  const source = { value: 'source' as const, label: t(file.kind === 'markdown' ? 'preview.text' : 'preview.code') };
  const result = { value: 'preview' as const, label: t(preview.title) };
  return initialSide.value === 'source' ? [source, result] : [result, source];
});
</script>

<template>
  <template v-if="isCompact">
    <div class="toolbar">
      <ChoiceGroup v-model="side" class="switch" :label="t('preview.side')" :options="sides" />
      <PreviewLinks :links="preview.links" />
    </div>
    <!-- Both stay mounted, so switching does not restart the preview. -->
    <div v-show="side === 'source'" class="side"><slot /></div>
    <FilePreview v-show="side === 'preview'" :file-id="file.id" :preview="preview" class="side" />
  </template>

  <SplitterGroup v-else class="side" direction="horizontal">
    <SplitterPanel :default-size="54" :min-size="20"><slot /></SplitterPanel>
    <SplitterResizeHandle class="handle" :aria-label="t('preview.resize')" />
    <SplitterPanel :min-size="20"><FilePreview :file-id="file.id" :preview="preview" /></SplitterPanel>
  </SplitterGroup>
</template>

<style scoped>
.side {
  flex: 1;
  min-height: 0;
}

.toolbar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 6px 12px;
  border-bottom: 1px solid var(--line);
}

.switch {
  flex: 1;
}

.switch :deep(button) {
  flex: 1;
}

.handle {
  flex: none;
  position: relative;
  width: 1px;
  background: var(--line);
}

/* Easier to grab than it looks. */
.handle::after {
  content: '';
  position: absolute;
  inset: 0 -4px;
  z-index: 1;
}

.handle:hover,
.handle:focus-visible {
  background: var(--accent);
}
</style>
