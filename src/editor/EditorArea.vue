<script setup lang="ts">
import { TabsContent, TabsRoot } from 'reka-ui';
import EditorTabs from '@/tabs/EditorTabs.vue';
import { useTabsStore } from '@/tabs/useTabsStore';
import EmptyEditor from './EmptyEditor.vue';
import { editors } from './editors';

const tabs = useTabsStore();
</script>

<template>
  <!-- Hidden editors stay mounted, so switching tabs keeps their scroll position and state. -->
  <TabsRoot
    class="editor-area"
    :model-value="tabs.activeId ?? ''"
    :unmount-on-hide="false"
    @update:model-value="tabs.open(String($event))"
  >
    <EditorTabs />
    <TabsContent v-for="file in tabs.openFiles" :key="file.id" :value="file.id" class="content" tabindex="-1">
      <component :is="editors[file.kind]" :file="file" />
    </TabsContent>
    <EmptyEditor v-if="!tabs.activeId" />
  </TabsRoot>
</template>

<style scoped>
.editor-area {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.content[hidden] {
  display: none;
}
</style>
