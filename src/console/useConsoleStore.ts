import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import type { MessageKey } from '@/i18n';

/** Info entries are stored by message key, so the log follows a language change. */
export type ConsoleEntry =
  | { type: 'command'; text: string }
  | { type: 'result'; text: string }
  | { type: 'info'; message: MessageKey };

export const useConsoleStore = defineStore('console', () => {
  const entries = ref<ConsoleEntry[]>([]);

  /** The comment on the last thing that happened, if it got one. */
  const latestComment = computed(() => {
    const last = entries.value.at(-1);
    return last?.type === 'info' ? last.message : null;
  });

  function command(text: string) {
    entries.value.push({ type: 'command', text });
  }

  function result(text: string) {
    entries.value.push({ type: 'result', text });
  }

  function info(message: MessageKey) {
    entries.value.push({ type: 'info', message });
  }

  return { entries, latestComment, command, result, info };
});
