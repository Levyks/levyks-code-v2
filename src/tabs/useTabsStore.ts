import { useLocalStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed } from 'vue';
import { findFile, type FileId } from '@/files';

/**
 * Open tabs in the order they are shown, plus the order they were last used in.
 * The most recently used tab is the active one, so closing it falls back to the one before.
 */
export const useTabsStore = defineStore('tabs', () => {
  const openIds = useLocalStorage<FileId[]>('levyks:tabs', []);
  const recentIds = useLocalStorage<FileId[]>('levyks:recent-tabs', []);
  dropStaleTabs();

  const openFiles = computed(() => openIds.value.map(findFile).filter((file) => file !== undefined));
  const activeId = computed(() => recentIds.value[0] ?? null);
  const activeFile = computed(() => findFile(activeId.value));

  /** Focuses the file's tab, adding it next to the active one if it is not open yet. */
  function open(id: FileId) {
    if (!findFile(id)) return;
    if (!openIds.value.includes(id)) {
      const activeIndex = openIds.value.findIndex((other) => other === activeId.value);
      const index = activeIndex === -1 ? openIds.value.length : activeIndex + 1;
      openIds.value = insertAt(openIds.value, index, id);
    }
    recentIds.value = [id, ...recentIds.value.filter((other) => other !== id)];
  }

  function close(...ids: FileId[]) {
    openIds.value = openIds.value.filter((id) => !ids.includes(id));
    recentIds.value = recentIds.value.filter((id) => !ids.includes(id));
  }

  function closeOthers(id: FileId) {
    close(...openIds.value.filter((other) => other !== id));
  }

  function closeAll() {
    close(...openIds.value);
  }

  /** Moves a tab to an index in the strip. Indexes out of range go to the nearest end. */
  function move(id: FileId, index: number) {
    if (!openIds.value.includes(id)) return;
    const others = openIds.value.filter((other) => other !== id);
    openIds.value = insertAt(others, Math.max(0, index), id);
  }

  /** Stored tabs can point to files that were renamed or removed since the last visit. */
  function dropStaleTabs() {
    const open = [...new Set(openIds.value)].filter((id) => findFile(id));
    const recent = new Set(recentIds.value.filter((id) => open.includes(id)));
    openIds.value = open;
    recentIds.value = [...new Set([...recent, ...open])];
  }

  return { openIds, openFiles, activeId, activeFile, open, close, closeOthers, closeAll, move };
});

function insertAt(ids: FileId[], index: number, id: FileId): FileId[] {
  return [...ids.slice(0, index), id, ...ids.slice(index)];
}
