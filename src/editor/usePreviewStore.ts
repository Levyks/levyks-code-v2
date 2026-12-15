import { defineStore } from 'pinia';
import { ref, shallowRef } from 'vue';
import type { FileId } from '@/files';

export type PreviewSide = 'source' | 'preview';

/** Lets a file and the preview beside it talk to each other. */
export const usePreviewStore = defineStore('preview', () => {
  /** The side each file shows on phones, where there is only room for one. */
  const sides = ref<Record<FileId, PreviewSide>>({});
  /** What the file last asked its preview to show. The meaning of `topic` is up to the preview. */
  const request = shallowRef<{ fileId: FileId; topic: string } | null>(null);

  function showSide(fileId: FileId, side: PreviewSide) {
    sides.value[fileId] = side;
  }

  function showTopic(fileId: FileId, topic: string) {
    request.value = { fileId, topic };
    showSide(fileId, 'preview');
  }

  return { sides, request, showSide, showTopic };
});
