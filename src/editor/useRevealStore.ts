import { defineStore } from 'pinia';
import { nextTick, shallowRef, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue';
import type { FileId, WorkspaceFile } from '@/files';
import { usePreviewStore } from './usePreviewStore';

/** Lets any part of the workbench ask an editor to scroll to a line. */
export const useRevealStore = defineStore('reveal', () => {
  const request = shallowRef<{ fileId: FileId; line: number } | null>(null);

  function reveal(fileId: FileId, line: number) {
    request.value = { fileId, line };
  }

  return { request, reveal };
});

/** Scrolls an editor when a line of its file is requested. Lines are marked with `data-line`. */
export function useReveal(
  file: MaybeRefOrGetter<WorkspaceFile>,
  scroller: Readonly<Ref<HTMLElement | null>>,
) {
  const store = useRevealStore();
  const previews = usePreviewStore();

  watch(
    () => store.request,
    async (request) => {
      if (request?.fileId !== toValue(file).id) return;
      previews.showSide(request.fileId, 'source');
      await nextTick();
      scroller.value?.querySelector(`[data-line="${request.line}"]`)?.scrollIntoView({ block: 'start' });
    },
  );
}
