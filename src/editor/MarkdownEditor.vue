<script setup lang="ts">
import type { MarkdownFile } from '@/files';
import FileBreadcrumb from './FileBreadcrumb.vue';
import MarkdownDocument from './MarkdownDocument.vue';
import PreviewSplit from './PreviewSplit.vue';

defineProps<{ file: MarkdownFile }>();
</script>

<template>
  <FileBreadcrumb :file="file" />
  <PreviewSplit v-if="file.preview" :file="file" :preview="file.preview">
    <MarkdownDocument :file="file" />
  </PreviewSplit>
  <MarkdownDocument v-else :file="file" class="alone" />
</template>

<style scoped>
.alone {
  flex: 1;
  min-height: 0;
}
</style>
