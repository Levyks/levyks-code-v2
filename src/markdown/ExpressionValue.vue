<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from '@/i18n';
import { evaluate } from './expressions';

const { source } = defineProps<{ source: string }>();

const { t } = useI18n();
const expanded = ref(false);
const value = computed(() => evaluate(source));
</script>

<template>
  <button
    type="button"
    class="value"
    :aria-expanded="expanded"
    :title="t('editor.toggleExpression')"
    @click="expanded = !expanded"
  >
    {{ expanded ? `${source} = ${value}` : value }}
  </button>
</template>

<style scoped>
.value {
  padding: 0 3px;
  border-bottom: 2px dotted;
  color: var(--blue);
  font-weight: 800;
}

.value:hover {
  background: var(--hover);
}

.value[aria-expanded='true'] {
  font-variation-settings: var(--mono);
  font-size: 14px;
  font-weight: 400;
}

/* Draws the eye to where the typed expression just turned into its result. */
.settle .value {
  animation: highlight 0.9s ease-out;
}

@keyframes highlight {
  0%,
  35% {
    background: var(--accent);
    color: var(--on-accent);
  }
}
</style>
