<script setup lang="ts">
import { computed } from 'vue';
import { entryFile, fileName } from '@/files';
import { useI18n } from '@/i18n';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import AppLogo from '@/ui/AppLogo.vue';
import FileIcon from '@/ui/FileIcon.vue';
import { useIsCompact } from '@/ui/useIsCompact';
import { useWorkbench } from '@/workbench/useWorkbench';

const { t } = useI18n();
const isCompact = useIsCompact();
const playback = usePlaybackStore();
const workbench = useWorkbench();

const isReturning = computed(() => playback.hasPlayed(entryFile.id));
</script>

<template>
  <div class="empty">
    <AppLogo class="logo" />
    <p>{{ t(isReturning ? 'editor.emptyReturning' : 'editor.empty') }}</p>
    <!-- On phones the project tree, and the guide in it, are out of sight. -->
    <button v-if="isCompact" type="button" class="open" @click="workbench.openFile(entryFile)">
      <FileIcon :file="entryFile" />
      <span class="name">{{ fileName(entryFile) }}</span>
      <span v-if="!isReturning">{{ t('project.startHere') }}</span>
    </button>
  </div>
</template>

<style scoped>
.empty {
  flex: 1;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
  padding: 24px;
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}

.logo {
  width: 120px;
  --logo-sail: var(--hover);
  --logo-sea: var(--hover);
}

.open {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 34px 0 20px;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 15px;
  font-variation-settings: var(--casual);
  font-weight: 700;
  clip-path: polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%);
}

.open :deep(svg) {
  color: inherit;
}

.name {
  margin-right: 14px;
  font-variation-settings: var(--mono);
}

@media (max-height: 500px) {
  .logo {
    width: 56px;
  }
}
</style>
