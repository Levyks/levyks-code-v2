<script setup lang="ts">
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectViewport,
} from 'reka-ui';
import { useI18n } from '@/i18n';
import AppIcon from '@/ui/AppIcon.vue';
import type { Example } from './examples';

defineProps<{ examples: Example[] }>();
/** None, while the visitor is looking at something that is not an example. */
const example = defineModel<Example | null>({ required: true });

const { t } = useI18n();
</script>

<template>
  <SelectRoot v-model="example" by="id">
    <SelectTrigger class="picker">
      <AppIcon name="sql" class="icon" />
      <span class="label">{{ t('trixdb.example') }}</span>
      <span v-if="example" class="name">{{ t(example.name) }}</span>
      <AppIcon name="folderOpen" :size="10" class="arrow" />
    </SelectTrigger>
    <SelectPortal>
      <SelectContent class="menu" position="popper" align="start" :side-offset="4">
        <SelectViewport>
          <SelectItem v-for="item in examples" :key="item.id" class="menu-item" :value="item">
            <SelectItemIndicator class="menu-check"><AppIcon name="check" :size="12" /></SelectItemIndicator>
            <SelectItemText>{{ t(item.name) }}</SelectItemText>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

<style scoped>
.picker {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px;
}

.picker:hover,
.picker[data-state='open'] {
  background: var(--hover);
}

.icon {
  color: var(--accent);
}

.label {
  color: var(--muted);
}

.name {
  font-weight: 600;
}

.arrow {
  color: var(--muted);
}

@media (max-width: 760px), (max-height: 500px) {
  .picker {
    height: 48px;
  }
}
</style>
