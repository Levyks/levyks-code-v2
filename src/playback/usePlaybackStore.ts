import { useLocalStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed, ref, shallowRef, watch } from 'vue';
import { useConsoleStore } from '@/console/useConsoleStore';
import type { FileId, WorkspaceFile } from '@/files';
import { evaluate } from '@/markdown/expressions';
import { splitLines } from '@/markdown/parse';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import { useTabsStore } from '@/tabs/useTabsStore';
import { buildKeystrokes } from './keystrokes';
import { startTypewriter, type TypedPosition } from './typewriter';
import { createTypingSound } from './typingSound';

/** Pauses at least this long, in milliseconds, are silent. */
const SILENT_PAUSE = 200;

interface PlaybackSession extends TypedPosition {
  fileId: FileId;
}

/** Runs the show where a file types itself, and remembers which files already had theirs. */
export const usePlaybackStore = defineStore('playback', () => {
  const preferences = usePreferencesStore();
  const tabs = useTabsStore();
  const output = useConsoleStore();
  const sound = createTypingSound();

  const session = shallowRef<PlaybackSession | null>(null);
  const playedIds = useLocalStorage<FileId[]>('levyks:played', []);
  /** Files typed since the page loaded. Unlike `playedIds`, this is not persisted. */
  const typedIds = ref<FileId[]>([]);
  let stopTypewriter = () => {};

  const isPlaying = computed(() => session.value !== null);

  function hasPlayed(id: FileId) {
    return playedIds.value.includes(id);
  }

  function markPlayed(id: FileId) {
    if (!hasPlayed(id)) playedIds.value = [...playedIds.value, id];
  }

  /** Call it from a user gesture, or the browser keeps the sound muted. */
  function play(file: WorkspaceFile) {
    if (file.kind !== 'markdown' || !file.performance) return;
    stopTypewriter();
    sound.start();
    if (!typedIds.value.includes(file.id)) typedIds.value.push(file.id);
    session.value = { fileId: file.id, line: 0, buffer: '' };

    const { locale } = preferences;
    stopTypewriter = startTypewriter({
      keystrokes: buildKeystrokes(splitLines(file.source[locale]), file.performance.typos[locale]),
      onKeystroke(keystroke, position) {
        session.value = { fileId: file.id, ...position };
        sound.setAudible(preferences.sound && keystroke.pause < SILENT_PAUSE);
        if (keystroke.type === 'insert' && keystroke.completes) {
          output.result(`${keystroke.completes} = ${evaluate(keystroke.completes)}`);
        }
      },
      onFinish() {
        finish();
        output.info('console.typed');
      },
    });
  }

  /** Ends the show right away, leaving the file complete. */
  function finish() {
    if (!session.value) return;
    stopTypewriter();
    sound.stop();
    markPlayed(session.value.fileId);
    session.value = null;
  }

  // The show stops if nobody can watch it, or if the text it is typing changes language.
  watch(
    () => tabs.activeId,
    (activeId) => {
      if (activeId !== session.value?.fileId) finish();
    },
  );
  watch(() => preferences.locale, finish);

  return { session, typedIds, isPlaying, hasPlayed, markPlayed, play, finish };
});
