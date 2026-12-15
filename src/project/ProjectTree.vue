<script setup lang="ts">
import { TreeItem, TreeRoot } from 'reka-ui';
import { computed } from 'vue';
import { entryFile, fileTree } from '@/files';
import type { TreeNode } from '@/files/tree';
import { useI18n } from '@/i18n';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { useTabsStore } from '@/tabs/useTabsStore';
import AppIcon from '@/ui/AppIcon.vue';
import FileIcon from '@/ui/FileIcon.vue';
import PanelHeader from '@/ui/PanelHeader.vue';
import { useWorkbench } from '@/workbench/useWorkbench';

const emit = defineEmits<{ navigate: [] }>();

const { t } = useI18n();
const playback = usePlaybackStore();
const tabs = useTabsStore();
const workbench = useWorkbench();

const foldersExpanded = fileTree.filter((node) => node.type === 'folder').map((node) => node.key);
/** Points first-time visitors at the entry file until they open something. */
const guideVisible = computed(() => !tabs.activeId && !playback.hasPlayed(entryFile.id));

function isActive(node: TreeNode) {
  return node.type === 'file' && node.file.id === tabs.activeId;
}

function isGuided(node: TreeNode) {
  return guideVisible.value && node.type === 'file' && node.file.id === entryFile.id;
}

function isBeingTyped(node: TreeNode) {
  return node.type === 'file' && node.file.id === playback.session?.fileId;
}

function activate(node: TreeNode) {
  if (node.type !== 'file') return;
  workbench.openFile(node.file);
  emit('navigate');
}
</script>

<template>
  <section>
    <PanelHeader class="heading" :title="t('project.title')"><span class="root">~/levyks</span></PanelHeader>
    <TreeRoot
      v-slot="{ flattenItems }"
      class="tree"
      :aria-label="t('project.title')"
      :items="fileTree"
      :get-key="(node) => node.key"
      :get-children="(node) => (node.type === 'folder' ? node.children : undefined)"
      :default-expanded="foldersExpanded"
    >
      <TreeItem
        v-for="{ _id, value: node, level, bind } in flattenItems"
        v-slot="{ isExpanded }"
        :key="_id"
        v-bind="bind"
        class="item"
        :class="{ active: isActive(node), guided: isGuided(node) }"
        :style="{ '--depth': level - 1 }"
        @select="activate(node)"
      >
        <AppIcon v-if="node.type === 'folder'" :name="isExpanded ? 'folderOpen' : 'folderClosed'" />
        <FileIcon v-else :file="node.file" />
        <span>{{ node.name }}</span>
        <span v-if="isGuided(node)" class="hint">{{ t('project.startHere') }}</span>
        <span v-else-if="isBeingTyped(node)" class="modified" aria-hidden="true">M</span>
      </TreeItem>
    </TreeRoot>
  </section>
</template>

<style scoped>
/* As tall as the tab strip, so the tree starts level with the editor. */
.heading {
  height: 37px;
}

.root {
  font-variation-settings: var(--mono);
  font-size: 12px;
}

.tree {
  padding-bottom: 12px;
  font-variation-settings: var(--mono);
}

.item {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--row-height);
  padding: 0 12px 0 calc(12px + var(--depth) * 16px);
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
}

.item:hover,
.item.active {
  background: var(--hover);
}

.modified {
  margin-left: auto;
  color: var(--pink);
}

/* A flag that sticks out of the sidebar, over the empty editor. */
.item.guided {
  width: calc(100% + 130px);
  height: calc(var(--row-height) + 4px);
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 700;
  clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 50%, calc(100% - 18px) 100%, 0 100%);
  animation: nudge 1.8s ease-in-out infinite;
}

.item.guided:focus-visible {
  outline-color: var(--on-accent);
  outline-offset: -4px;
}

.guided :deep(svg) {
  color: inherit;
}

.hint {
  margin-left: auto;
  padding-right: 18px;
  font-variation-settings: var(--casual);
}

@keyframes nudge {
  50% {
    transform: translateX(6px);
  }
}

@media (max-width: 760px), (max-height: 500px) {
  .item.guided {
    width: calc(100% - 10px);
  }
}
</style>
