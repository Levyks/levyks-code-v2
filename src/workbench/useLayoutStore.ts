import { useLocalStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed } from 'vue';

/** Which optional parts of the workbench are visible. */
export const useLayoutStore = defineStore('layout', () => {
  const stored = useLocalStorage('levyks:layout', { panel: true, minimap: true }, { mergeDefaults: true });

  function togglePanel() {
    stored.value.panel = !stored.value.panel;
  }

  function toggleMinimap() {
    stored.value.minimap = !stored.value.minimap;
  }

  return {
    panel: computed(() => stored.value.panel),
    minimap: computed(() => stored.value.minimap),
    togglePanel,
    toggleMinimap,
  };
});
