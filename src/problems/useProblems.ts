import { computed } from 'vue';
import { files } from '@/files';
import { useI18n } from '@/i18n';
import { splitLines } from '@/markdown/parse';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';

export interface Problem {
  severity: 'error' | 'warning';
  message: string;
  location: string;
}

export function useProblems() {
  const { t } = useI18n();
  const playback = usePlaybackStore();
  const preferences = usePreferencesStore();

  const themeProblems = computed<Problem[]>(() =>
    preferences.theme === 'light'
      ? [{ severity: 'error', message: t('problems.lightTheme'), location: 'preferences' }]
      : [],
  );

  /** Typos made on purpose, reported once the line they were on is done. */
  const typoProblems = computed<Problem[]>(() =>
    files
      .filter((file) => file.kind === 'markdown')
      .filter((file) => playback.typedIds.includes(file.id))
      .flatMap((file) => {
        const lines = splitLines(file.source[preferences.locale]);
        const typedLines = playback.session?.fileId === file.id ? playback.session.line : lines.length;
        const typos = file.performance?.typos[preferences.locale] ?? [];

        return typos
          .map(({ word, typedAs }) => ({ typedAs, line: lines.findIndex((line) => line.includes(word)) }))
          .filter(({ line }) => line < typedLines)
          .map(({ typedAs, line }): Problem => ({
            severity: 'warning',
            message: t('problems.typo', { typedAs }),
            location: `${file.path}:${line + 1}`,
          }));
      }),
  );

  return computed(() => [...themeProblems.value, ...typoProblems.value]);
}
