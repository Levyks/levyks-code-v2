<script setup lang="ts">
import { useTitle } from '@vueuse/core';
import { computed } from 'vue';
import { entryFile, fileName } from '@/files';
import { useI18n } from '@/i18n';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { useTabsStore } from '@/tabs/useTabsStore';
import AppIcon from '@/ui/AppIcon.vue';
import AppLogo from '@/ui/AppLogo.vue';
import { useIsCompact } from '@/ui/useIsCompact';
import MainMenu from './MainMenu.vue';
import NavigationDrawer from './NavigationDrawer.vue';
import { useWorkbench } from './useWorkbench';

const { t } = useI18n();
const isCompact = useIsCompact();
const playback = usePlaybackStore();
const tabs = useTabsStore();
const workbench = useWorkbench();

const activeName = computed(() => tabs.activeFile && fileName(tabs.activeFile));
const title = computed(() => {
  if (!activeName.value) return isCompact.value ? 'Levyks Code' : 'levyks';
  return isCompact.value ? activeName.value : `levyks / ${activeName.value}`;
});
/** The button always runs the entry file. Phones have no room to say so, hence only show it there. */
const showRun = computed(() => !isCompact.value || playback.isPlaying || tabs.activeId === entryFile.id);
const runLabel = computed(() => t(playback.isPlaying ? 'command.skip' : 'command.run'));
useTitle(() => (activeName.value ? `${activeName.value} | Levyks Code` : 'Levyks Code'));

function toggleRun() {
  if (playback.isPlaying) workbench.skipTyping();
  else workbench.runFile(entryFile);
}
</script>

<template>
  <header class="title-bar">
    <NavigationDrawer v-if="isCompact" />
    <template v-else>
      <AppLogo class="logo" />
      <MainMenu />
    </template>
    <span class="title">{{ title }}</span>
    <span v-if="!isCompact" class="run-target">{{ fileName(entryFile) }}</span>
    <button
      v-if="showRun"
      type="button"
      class="run"
      :class="{ playing: playback.isPlaying }"
      :aria-label="runLabel"
      @click="toggleRun"
    >
      <AppIcon :name="playback.isPlaying ? 'skip' : 'run'" :size="12" />
      <span class="run-label">{{ runLabel }}</span>
    </button>
  </header>
</template>

<style scoped>
.title-bar {
  flex: none;
  display: flex;
  align-items: center;
  height: 44px;
  padding: 0 10px;
  border-bottom: 1px solid var(--line);
  background: var(--top);
}

.logo {
  flex: none;
  width: 22px;
  margin: 0 10px 0 4px;
}

.title {
  flex: 1;
  overflow: hidden;
  color: var(--muted);
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.run-target {
  display: flex;
  align-items: center;
  height: 30px;
  margin-right: 4px;
  padding: 0 12px;
  border: 1px solid var(--line);
  font-variation-settings: var(--mono);
}

.run {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 30px;
  padding: 0 14px;
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 700;
  white-space: nowrap;
}

@media (max-width: 760px), (max-height: 500px) {
  .title-bar {
    height: calc(48px + env(safe-area-inset-top));
    padding: env(safe-area-inset-top) calc(8px + env(safe-area-inset-right)) 0 calc(2px + env(safe-area-inset-left));
  }

  .title {
    color: var(--text);
    font-size: 15px;
    font-weight: 600;
  }

  .run {
    min-width: 44px;
    height: 40px;
    padding: 0 12px;
  }

  /* Balances the menu button when there is no run button, so the title stays centered. */
  .title:last-child {
    margin-right: 38px;
  }

  /* While typing, the label explains the way out. Otherwise the icon is enough. */
  .run:not(.playing) .run-label {
    display: none;
  }
}
</style>
