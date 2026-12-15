<script setup lang="ts">
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from 'reka-ui';
import { ref } from 'vue';
import { useI18n } from '@/i18n';
import PreferencesPanel from '@/preferences/PreferencesPanel.vue';
import FileOutline from '@/project/FileOutline.vue';
import ProjectTree from '@/project/ProjectTree.vue';
import AppIcon from '@/ui/AppIcon.vue';
import AppLogo from '@/ui/AppLogo.vue';

const { t } = useI18n();
const isOpen = ref(false);
</script>

<template>
  <DialogRoot v-model:open="isOpen">
    <DialogTrigger class="trigger" :aria-label="t('drawer.open')"><AppIcon name="menu" :size="18" /></DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="overlay" />
      <DialogContent class="drawer" :aria-describedby="undefined">
        <header class="header">
          <AppLogo class="logo" />
          <DialogTitle class="title">Levyks Code</DialogTitle>
          <DialogClose class="close" :aria-label="t('drawer.close')"><AppIcon name="close" :size="16" /></DialogClose>
        </header>
        <ProjectTree @navigate="isOpen = false" />
        <FileOutline class="outline" @navigate="isOpen = false" />
        <PreferencesPanel class="preferences" />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style scoped>
.trigger,
.close {
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
}

.overlay {
  position: fixed;
  inset: 0;
  z-index: 5;
  background: rgb(0 0 0 / 0.5);
}

.drawer {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 6;
  width: min(320px, 86vw);
  display: flex;
  flex-direction: column;
  padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom) env(safe-area-inset-left);
  background: var(--side);
  box-shadow: 12px 0 32px rgb(0 0 0 / 0.35);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.header {
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 4px 12px;
  border-bottom: 1px solid var(--line);
}

.logo {
  width: 24px;
}

.title {
  flex: 1;
  font-size: 17px;
  font-variation-settings: var(--casual);
  font-weight: 800;
}

/* Takes its own height, so the whole drawer scrolls as one. */
.drawer .outline {
  flex: 1 0 auto;
}

.preferences {
  flex: none;
  border-width: 1px 0 0;
}

.overlay[data-state='open'] {
  animation: fade 0.2s;
}

.overlay[data-state='closed'] {
  animation: fade 0.15s reverse;
}

.drawer[data-state='open'] {
  animation: slide 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.drawer[data-state='closed'] {
  animation: slide 0.15s ease-in reverse;
}

@keyframes fade {
  from {
    opacity: 0;
  }
}

@keyframes slide {
  from {
    transform: translateX(-100%);
  }
}
</style>
