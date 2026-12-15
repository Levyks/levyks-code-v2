<script setup lang="ts">
import { computed } from 'vue';
import { useConsoleStore } from '@/console/useConsoleStore';
import { useVisibleLines } from '@/editor/useVisibleLines';
import { useI18n } from '@/i18n';
import { localeNames } from '@/i18n/locales';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import { useProblems } from '@/problems/useProblems';
import { useTabsStore } from '@/tabs/useTabsStore';
import { useIsCompact } from '@/ui/useIsCompact';
import { useLayoutStore } from './useLayoutStore';
import { useWorkbench } from './useWorkbench';

const { t } = useI18n();
const isCompact = useIsCompact();
const layout = useLayoutStore();
const output = useConsoleStore();
const playback = usePlaybackStore();
const preferences = usePreferencesStore();
const problems = useProblems();
const tabs = useTabsStore();
const workbench = useWorkbench();
const lines = useVisibleLines(() => tabs.activeFile);

const status = computed(() => {
  if (playback.isPlaying) return t('status.typing');
  // Phones have no room for the console, so its latest comment is shown here instead.
  if (isCompact.value && output.latestComment) return t(output.latestComment);
  return t(tabs.activeFile ? 'status.readOnly' : 'status.ready');
});

const position = computed(() => {
  const { session } = playback;
  if (!session) return t('status.lines', { count: lines.value.length });
  return t('status.position', { line: session.line + 1, column: session.buffer.length + 1 });
});
</script>

<template>
  <footer class="status-bar">
    <button v-if="!isCompact" type="button" @click="layout.togglePanel">
      {{ t('problems.title') }}: {{ problems.length }}
    </button>
    <span class="status" role="status">{{ status }}</span>
    <span v-if="tabs.activeFile && !isCompact" class="position">{{ position }}</span>
    <button type="button" @click="preferences.sound = !preferences.sound">
      {{ t(preferences.sound ? 'status.soundOn' : 'status.soundOff') }}
    </button>
    <!-- On phones these are in the navigation drawer. -->
    <template v-if="!isCompact">
      <button type="button" @click="workbench.setTheme(preferences.theme === 'dark' ? 'light' : 'dark')">
        {{ t(preferences.theme === 'dark' ? 'command.darkTheme' : 'command.lightTheme') }}
      </button>
      <button type="button" @click="workbench.setLocale(preferences.locale === 'en' ? 'pt' : 'en')">
        {{ localeNames[preferences.locale] }}
      </button>
    </template>
  </footer>
</template>

<style scoped>
.status-bar {
  flex: none;
  display: flex;
  align-items: center;
  padding: 0 4px;
  border-top: 1px solid var(--line);
  background: var(--top);
  font-size: 12px;
}

button {
  height: var(--status-height);
  padding: 0 10px;
  white-space: nowrap;
}

button:hover {
  background: var(--hover);
}

.status {
  flex: 1;
  min-width: 0;
  padding: 0 10px;
  color: var(--muted);
}

.position {
  padding: 0 10px;
  font-variation-settings: var(--mono);
  font-size: 12px;
}

@media (max-width: 760px), (max-height: 500px) {
  .status-bar {
    padding: 0 calc(4px + env(safe-area-inset-right)) env(safe-area-inset-bottom) calc(4px + env(safe-area-inset-left));
  }
}
</style>
