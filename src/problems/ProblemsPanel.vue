<script setup lang="ts">
import { useI18n } from '@/i18n';
import AppIcon from '@/ui/AppIcon.vue';
import PanelHeader from '@/ui/PanelHeader.vue';
import { useProblems } from './useProblems';

const { t } = useI18n();
const problems = useProblems();
</script>

<template>
  <section class="problems" :aria-label="t('problems.title')">
    <PanelHeader :title="t('problems.title')">{{ problems.length }}</PanelHeader>
    <p v-if="!problems.length" class="none">{{ t('problems.none') }}</p>
    <ul v-else>
      <li v-for="problem in problems" :key="problem.message">
        <AppIcon :name="problem.severity" :class="problem.severity" />
        <span>{{ problem.message }} <span class="location">{{ problem.location }}</span></span>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.problems {
  min-width: 0;
  overflow: auto;
  line-height: 20px;
}

.none {
  padding: 0 12px;
  color: var(--muted);
}

li {
  display: flex;
  gap: 8px;
  padding: 0 12px 8px;
}

li :deep(svg) {
  margin-top: 3px;
}

.error {
  color: var(--pink);
}

.warning {
  color: var(--peach);
}

.location {
  color: var(--muted);
  font-variation-settings: var(--mono);
}
</style>
