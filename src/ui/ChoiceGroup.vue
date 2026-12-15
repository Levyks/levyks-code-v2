<script setup lang="ts" generic="Value extends string">
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui';

defineProps<{ label: string; options: { value: Value; label: string }[] }>();
const model = defineModel<Value>({ required: true });
</script>

<template>
  <RadioGroupRoot
    class="group"
    orientation="horizontal"
    :aria-label="label"
    :model-value="model"
    @update:model-value="model = $event as Value"
  >
    <RadioGroupItem v-for="option in options" :key="option.value" class="option" :value="option.value">
      {{ option.label }}
    </RadioGroupItem>
  </RadioGroupRoot>
</template>

<style scoped>
.group {
  display: flex;
  gap: 4px;
}

.option {
  height: var(--control-height);
  padding: 0 12px;
  border: 1px solid var(--line);
  white-space: nowrap;
}

.option:hover {
  background: var(--hover);
}

.option[data-state='checked'] {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 700;
}
</style>
