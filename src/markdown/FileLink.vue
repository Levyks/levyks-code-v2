<script setup lang="ts">
import type { FileId } from '@/files';
import { useWorkbench } from '@/workbench/useWorkbench';

defineProps<{ fileId: FileId; text: string }>();

const { followLink } = useWorkbench();
</script>

<template>
  <!-- An anchor, because a button would not flow with the text around it. -->
  <a :href="`#${fileId}`" class="file-link" @click.prevent="followLink(fileId)">{{ text }}</a>
</template>

<style scoped>
/* Looks like the external links in InlineContent.vue, but opens a tab in here. */
.file-link {
  color: var(--blue);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.file-link:hover {
  color: var(--text);
}
</style>
