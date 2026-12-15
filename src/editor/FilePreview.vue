<script setup lang="ts">
import { defineAsyncComponent, ref, watchEffect } from 'vue';
import type { FileId, PreviewSource } from '@/files';
import { useI18n } from '@/i18n';
import { useTabsStore } from '@/tabs/useTabsStore';
import LoadingMessage from '@/ui/LoadingMessage.vue';
import PanelHeader from '@/ui/PanelHeader.vue';
import { useIsCompact } from '@/ui/useIsCompact';
import PreviewLinks from './PreviewLinks.vue';

const { fileId, preview } = defineProps<{ fileId: FileId; preview: PreviewSource }>();

const { t } = useI18n();
const isCompact = useIsCompact();
const tabs = useTabsStore();

/** Tabs restored in the background are mounted too, so this waits until the file is really on screen. */
const wasShown = ref(false);
watchEffect(() => {
  if (tabs.activeId === fileId) wasShown.value = true;
});

const Content = defineAsyncComponent({ loader: preview.load, loadingComponent: LoadingMessage, delay: 0 });
</script>

<template>
  <section class="preview" :aria-label="t(preview.title)">
    <!-- On phones the switch above already says this is the preview, and holds the links. -->
    <PanelHeader v-if="!isCompact" :title="t(preview.title)"><PreviewLinks :links="preview.links" /></PanelHeader>
    <div class="content">
      <Content v-if="wasShown" />
    </div>
  </section>
</template>

<style scoped>
.preview {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.content:not(:first-child) {
  border-top: 1px solid var(--line);
}

.content {
  position: relative;
  flex: 1;
  min-height: 0;
}
</style>
