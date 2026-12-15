<script setup lang="ts">
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuTrigger,
  TabsTrigger,
} from 'reka-ui';
import { computed, ref } from 'vue';
import { fileName, type WorkspaceFile } from '@/files';
import { useI18n } from '@/i18n';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import AppIcon from '@/ui/AppIcon.vue';
import FileIcon from '@/ui/FileIcon.vue';
import { useTabsStore } from './useTabsStore';

const { file, index, dropTarget } = defineProps<{
  file: WorkspaceFile;
  index: number;
  /** Whether another tab is being dragged and could land here. */
  dropTarget: boolean;
}>();
const emit = defineEmits<{ closeFromKeyboard: []; dragStart: []; dragEnd: []; drop: [] }>();

const { t } = useI18n();
const playback = usePlaybackStore();
const tabs = useTabsStore();

const hovered = ref(false);
const name = computed(() => fileName(file));
const unsaved = computed(() => playback.session?.fileId === file.id);
const isOnlyTab = computed(() => tabs.openIds.length === 1);
const isLast = computed(() => index === tabs.openIds.length - 1);

function onDrop() {
  hovered.value = false;
  emit('drop');
}
</script>

<template>
  <ContextMenuRoot>
    <ContextMenuTrigger as-child>
      <div
        class="tab"
        :class="{ active: tabs.activeId === file.id, 'drop-here': dropTarget && hovered }"
        role="presentation"
        draggable="true"
        @mousedown.middle.prevent
        @auxclick.middle="tabs.close(file.id)"
        @dragstart="emit('dragStart')"
        @dragend="emit('dragEnd')"
        @dragenter.prevent
        @dragover.prevent="hovered = true"
        @dragleave="hovered = false"
        @drop.prevent="onDrop"
      >
        <TabsTrigger :value="file.id" class="trigger" @keydown.delete="emit('closeFromKeyboard')">
          <FileIcon :file="file" />{{ name }}
        </TabsTrigger>
        <button
          class="close"
          :class="{ unsaved }"
          type="button"
          tabindex="-1"
          :aria-label="t('tabs.closeNamed', { name })"
          @click="tabs.close(file.id)"
        >
          <AppIcon :name="unsaved ? 'dot' : 'close'" :size="12" />
        </button>
      </div>
    </ContextMenuTrigger>

    <ContextMenuPortal>
      <ContextMenuContent class="menu">
        <ContextMenuItem class="menu-item" @select="tabs.close(file.id)">{{ t('tabs.close') }}</ContextMenuItem>
        <ContextMenuItem class="menu-item" :disabled="isOnlyTab" @select="tabs.closeOthers(file.id)">
          {{ t('tabs.closeOthers') }}
        </ContextMenuItem>
        <ContextMenuItem class="menu-item" @select="tabs.closeAll()">{{ t('tabs.closeAll') }}</ContextMenuItem>
        <ContextMenuSeparator class="menu-separator" />
        <ContextMenuItem class="menu-item" :disabled="index === 0" @select="tabs.move(file.id, index - 1)">
          {{ t('tabs.moveLeft') }}
        </ContextMenuItem>
        <ContextMenuItem class="menu-item" :disabled="isLast" @select="tabs.move(file.id, index + 1)">
          {{ t('tabs.moveRight') }}
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>

<style scoped>
.tab {
  flex: none;
  display: flex;
  align-items: center;
  padding-right: 20px;
  color: var(--muted);
  font-variation-settings: var(--mono);
}

/* The slanted edge echoes the sail in the logo. */
.tab.active {
  background: var(--background);
  box-shadow: inset 0 3px var(--accent);
  color: var(--text);
  clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 100%, 0 100%);
}

.tab.drop-here {
  background: var(--hover);
}

.trigger {
  height: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 6px 0 14px;
}

.close {
  width: 24px;
  height: 24px;
  display: grid;
  place-items: center;
}

.close:hover {
  background: var(--hover);
  color: var(--text);
}

@media (max-width: 760px), (max-height: 500px) {
  .close {
    width: 36px;
    height: 44px;
  }
}
</style>
