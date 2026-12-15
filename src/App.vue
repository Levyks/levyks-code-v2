<script setup lang="ts">
import ConsolePanel from '@/console/ConsolePanel.vue';
import EditorArea from '@/editor/EditorArea.vue';
import ProblemsPanel from '@/problems/ProblemsPanel.vue';
import FileOutline from '@/project/FileOutline.vue';
import ProjectTree from '@/project/ProjectTree.vue';
import StatusBar from '@/workbench/StatusBar.vue';
import TitleBar from '@/workbench/TitleBar.vue';
import { useIsCompact } from '@/ui/useIsCompact';
import { useLayoutStore } from '@/workbench/useLayoutStore';
import { useWorkbench } from '@/workbench/useWorkbench';

const isCompact = useIsCompact();
const layout = useLayoutStore();
useWorkbench().start();
</script>

<template>
  <div class="workbench">
    <TitleBar />
    <div class="body">
      <aside v-if="!isCompact" class="sidebar">
        <ProjectTree />
        <FileOutline />
      </aside>
      <main class="main">
        <EditorArea />
        <div v-if="layout.panel && !isCompact" class="panel">
          <ConsolePanel />
          <ProblemsPanel />
        </div>
      </main>
    </div>
    <StatusBar />
  </div>
</template>

<style scoped>
.workbench {
  height: 100dvh;
  display: flex;
  flex-direction: column;
}

.body {
  flex: 1;
  min-height: 0;
  display: flex;
}

.sidebar {
  /* Above the editor, because the first visit guide sticks out over it. */
  position: relative;
  z-index: 1;
  flex: none;
  display: flex;
  flex-direction: column;
  width: 256px;
  border-right: 1px solid var(--line);
  background: var(--side);
}

.main {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.panel {
  flex: none;
  display: grid;
  grid-template-columns: 3fr 2fr;
  grid-template-rows: minmax(0, 1fr);
  height: 150px;
  border-top: 1px solid var(--line);
  background: var(--side);
}

.panel > :last-child {
  border-left: 1px solid var(--line);
}
</style>
