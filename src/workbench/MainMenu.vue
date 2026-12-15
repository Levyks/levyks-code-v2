<script setup lang="ts">
import {
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarItemIndicator,
  MenubarMenu,
  MenubarPortal,
  MenubarRoot,
  MenubarTrigger,
} from 'reka-ui';
import { useMenus } from '@/commands/useMenus';
import AppIcon from '@/ui/AppIcon.vue';

const menus = useMenus();
</script>

<template>
  <MenubarRoot class="menubar">
    <MenubarMenu v-for="menu in menus" :key="menu.id" :value="menu.id">
      <MenubarTrigger class="trigger">{{ menu.label }}</MenubarTrigger>
      <MenubarPortal>
        <MenubarContent class="menu" align="start" :side-offset="4">
          <template v-for="item in menu.items" :key="item.label">
            <MenubarItem v-if="item.type === 'link'" class="menu-item" as-child>
              <a :href="item.href" target="_blank" rel="noopener">{{ item.label }}</a>
            </MenubarItem>
            <MenubarCheckboxItem
              v-else-if="item.type === 'toggle'"
              class="menu-item"
              :model-value="item.checked"
              @select="item.run()"
            >
              <MenubarItemIndicator class="menu-check"><AppIcon name="check" :size="12" /></MenubarItemIndicator>
              {{ item.label }}
            </MenubarCheckboxItem>
            <MenubarItem v-else class="menu-item" :disabled="item.disabled" @select="item.run()">
              {{ item.label }}
            </MenubarItem>
          </template>
        </MenubarContent>
      </MenubarPortal>
    </MenubarMenu>
  </MenubarRoot>
</template>

<style scoped>
.menubar {
  display: flex;
  gap: 2px;
}

.trigger {
  height: 30px;
  padding: 0 10px;
}

.trigger:hover,
.trigger[data-state='open'] {
  background: var(--hover);
}
</style>
