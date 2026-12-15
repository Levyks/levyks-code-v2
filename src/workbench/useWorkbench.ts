import { usePreferredReducedMotion } from '@vueuse/core';
import { useConsoleStore } from '@/console/useConsoleStore';
import { entryFile, fileName, findFile, type FileId, type WorkspaceFile } from '@/files';
import type { Locale } from '@/i18n/locales';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { usePreferencesStore, type Theme } from '@/preferences/usePreferencesStore';
import { useTabsStore } from '@/tabs/useTabsStore';

/**
 * Everything a visitor can do, in one place. Components call these instead of writing
 * to the stores, so the console comments on an action no matter where it came from.
 */
export function useWorkbench() {
  const output = useConsoleStore();
  const playback = usePlaybackStore();
  const preferences = usePreferencesStore();
  const tabs = useTabsStore();
  const motionPreference = usePreferredReducedMotion();

  /** Restores the last visit, or sets the stage for a first one. */
  function start() {
    output.info('console.boot');

    if (tabs.openFiles.length) {
      tabs.openFiles.forEach((file) => playback.markPlayed(file.id));
      output.info('console.welcomeBack');
    } else if (motionPreference.value === 'reduce' && !playback.hasPlayed(entryFile.id)) {
      openFile(entryFile);
    } else if (!playback.hasPlayed(entryFile.id)) {
      output.info('console.waiting');
    }
  }

  /** The first time, files with a performance type themselves, unless the system asks for less motion. */
  function openFile(file: WorkspaceFile) {
    if (tabs.activeId === file.id) return;
    const isNew = file.kind === 'markdown' && file.performance && !playback.hasPlayed(file.id);
    const performs = isNew && motionPreference.value !== 'reduce';
    if (performs) return runFile(file);

    tabs.open(file.id);
    playback.markPlayed(file.id);
    output.command(`open ${fileName(file)}`);
  }

  /** Opens a file mentioned in another one. It may not be written yet. */
  function followLink(id: FileId) {
    const file = findFile(id);
    if (file) openFile(file);
    else output.info('console.unwrittenFile');
  }

  /** Types the file out. Always available, because here the visitor asked for it. */
  function runFile(file: WorkspaceFile) {
    tabs.open(file.id);
    output.command(`run ${fileName(file)}`);
    output.info('console.typing');
    playback.play(file);
  }

  function skipTyping() {
    playback.finish();
    output.info('console.skipped');
  }

  function setTheme(theme: Theme) {
    if (theme === preferences.theme) return;
    preferences.theme = theme;
    output.command(`theme ${theme}`);
    output.info(`console.${theme}`);
  }

  function setLocale(locale: Locale) {
    if (locale === preferences.locale) return;
    preferences.locale = locale;
    output.command(`lang ${locale}`);
    output.info('console.locale');
  }

  return { start, openFile, followLink, runFile, skipTyping, setTheme, setLocale };
}
