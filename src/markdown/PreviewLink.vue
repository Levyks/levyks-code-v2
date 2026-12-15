<script setup lang="ts">
import { usePreviewStore } from '@/editor/usePreviewStore';
import { useTabsStore } from '@/tabs/useTabsStore';
import AppIcon from '@/ui/AppIcon.vue';

const { topic } = defineProps<{ topic: string; text: string }>();

const previews = usePreviewStore();
const tabs = useTabsStore();

function show() {
  if (tabs.activeId) previews.showTopic(tabs.activeId, topic);
}
</script>

<template>
  <!-- An anchor, because a button would not flow with the text around it. -->
  <a :href="`#${topic}`" class="preview-link" @click.prevent="show"><AppIcon name="run" :size="9" />{{ text }}</a>
</template>

<style scoped>
.preview-link {
  color: var(--accent);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.preview-link:hover {
  color: var(--text);
}

.preview-link :deep(svg) {
  margin-right: 4px;
}
</style>
