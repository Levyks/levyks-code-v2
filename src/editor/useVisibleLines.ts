import { computed, toValue, type MaybeRefOrGetter } from 'vue';
import { fileSource, type WorkspaceFile } from '@/files';
import { splitLines } from '@/markdown/parse';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';

/** The finished lines of a file: all of them, or the ones typed so far while it is being typed. */
export function useVisibleLines(file: MaybeRefOrGetter<WorkspaceFile | undefined>) {
  const playback = usePlaybackStore();
  const preferences = usePreferencesStore();

  return computed(() => {
    const current = toValue(file);
    if (!current) return [];
    const lines = splitLines(fileSource(current, preferences.locale));
    return playback.session?.fileId === current.id ? lines.slice(0, playback.session.line) : lines;
  });
}
