<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue';
import type { MarkdownFile } from '@/files';
import MarkdownBlock from '@/markdown/MarkdownBlock.vue';
import { parseLine, splitLines } from '@/markdown/parse';
import { groupSections } from '@/markdown/sections';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import { useLayoutStore } from '@/workbench/useLayoutStore';
import EditorLine from './EditorLine.vue';
import EditorMinimap from './EditorMinimap.vue';
import TypingLine from './TypingLine.vue';
import { useFollowBottom } from './useFollowBottom';
import { useReveal } from './useRevealStore';
import { useVisibleLines } from './useVisibleLines';

const { file } = defineProps<{ file: MarkdownFile }>();

const layout = useLayoutStore();
const playback = usePlaybackStore();
const preferences = usePreferencesStore();

const scroller = useTemplateRef('scroller');
const lines = useVisibleLines(() => file);
const typing = computed(() => (playback.session?.fileId === file.id ? playback.session : null));
/** Sections come from the whole file, so a line is typed in the place where it will stay. */
const sections = computed(() => {
  const cursor = typing.value?.line ?? Infinity;
  return groupSections(splitLines(file.source[preferences.locale]).map(parseLine))
    .filter(({ start }) => start <= cursor)
    .map((section) => ({
      ...section,
      blocks: section.blocks.slice(0, cursor - section.start),
      hasCursor: cursor < section.start + section.blocks.length,
    }));
});

/** Follows the cursor while typing, unless the visitor is looking at something else. */
const { follow, restart } = useFollowBottom(scroller);
watch(typing, async (session, previous) => {
  if (!session) return;
  if (!previous) restart();
  await nextTick();
  follow();
});

useReveal(() => file, scroller);
</script>

<template>
  <div class="document">
    <article ref="scroller" class="lines">
      <div
        v-for="section in sections"
        :key="section.start"
        :class="{ 'beside-image': section.besideImage && section.blocks.length }"
      >
        <EditorLine
          v-for="(block, index) in section.blocks"
          :key="index"
          :number="section.start + index + 1"
          :block="block"
          :changed="playback.typedIds.includes(file.id)"
        >
          <MarkdownBlock :block="block" :settle="typing !== null" />
        </EditorLine>
        <TypingLine v-if="typing && section.hasCursor" :number="typing.line + 1" :buffer="typing.buffer" />
      </div>
    </article>
    <EditorMinimap v-if="layout.minimap && !file.preview" :lines="lines" />
  </div>
</template>

<style scoped>
.document {
  height: 100%;
  display: flex;
}

.lines {
  flex: 1;
  min-width: 0;
  overflow: auto;
  padding: 10px 0 16px;
}

/* The image hangs from its own line, and the lines after it are indented to its right. */
.beside-image {
  display: flex;
  flex-direction: column;
  min-height: calc(var(--image-size) + 16px);
}

.beside-image > :first-child {
  --image-margin: 4px 0 calc(20px - var(--image-size));
}

.beside-image > :not(:first-child) {
  --line-indent: calc(var(--image-size) + 20px);
}

.beside-image > :last-child {
  flex: 1;
}
</style>
