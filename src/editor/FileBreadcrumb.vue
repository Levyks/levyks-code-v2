<script setup lang="ts">
import { computed } from 'vue';
import type { WorkspaceFile } from '@/files';

const { file } = defineProps<{ file: WorkspaceFile }>();
const breadcrumb = computed(() => ['levyks', ...file.path.split('/')].join(' / '));
</script>

<template>
  <div class="breadcrumb">{{ breadcrumb }}</div>
</template>

<style scoped>
.breadcrumb {
  flex: none;
  height: 26px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--line);
  color: var(--muted);
  font-variation-settings: var(--mono);
  font-size: 12px;
}

/* The title bar already names the file. */
@media (max-width: 760px), (max-height: 500px) {
  .breadcrumb {
    display: none;
  }
}
</style>
