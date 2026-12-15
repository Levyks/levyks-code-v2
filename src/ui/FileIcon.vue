<script setup lang="ts">
import { computed } from 'vue';
import type { WorkspaceFile } from '@/files';
import AppIcon, { type IconName } from './AppIcon.vue';

const { file } = defineProps<{ file: WorkspaceFile }>();
const name = computed<IconName>(() => (file.kind === 'code' ? file.language : file.kind));
</script>

<template>
  <AppIcon :name="name" :class="name" />
</template>

<style scoped>
.markdown {
  color: var(--blue);
}

.sql {
  color: var(--accent);
}

.rust {
  color: var(--peach);
}
</style>
