<script setup lang="ts">
import { useI18n } from '@/i18n';
import AppIcon from './AppIcon.vue';

const { t } = useI18n();
</script>

<template>
  <div class="loading" role="status">
    <!-- A gear that turns while Rust gets ready. It was right there. -->
    <AppIcon name="rust" :size="48" class="gear" />
    {{ t('preview.loading') }}
  </div>
</template>

<style scoped>
.loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
  color: var(--muted);
  font-size: 14px;
}

.gear {
  color: var(--peach);
  animation: spin 2.4s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}
</style>
