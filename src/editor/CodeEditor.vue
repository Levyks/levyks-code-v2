<script setup lang="ts">
import type { CodeFile } from '@/files';
import CodeListing from './CodeListing.vue';
import FileBreadcrumb from './FileBreadcrumb.vue';
import PreviewSplit from './PreviewSplit.vue';

defineProps<{ file: CodeFile }>();
</script>

<template>
  <FileBreadcrumb :file="file" />
  <PreviewSplit v-if="file.preview" :file="file" :preview="file.preview"><CodeListing :file="file" /></PreviewSplit>
  <CodeListing v-else :file="file" />
</template>
