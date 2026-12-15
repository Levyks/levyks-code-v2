<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useI18n, type MessageKey } from '@/i18n';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import LoadingMessage from '@/ui/LoadingMessage.vue';
import { createTexts } from './cardTexts';
import { mountCard, setCardTexts, syncCardColors, unmountCard } from './saguiCard';

const { t } = useI18n();
const preferences = usePreferencesStore();

const spokenTexts: MessageKey[] = [
  'sagui.card.tagline',
  'sagui.card.why',
  'sagui.card.how',
  'sagui.card.proof',
  'sagui.card.cafune',
];

const stage = useTemplateRef('stage');
const status = ref<'loading' | 'ready' | 'failed'>('loading');

async function load() {
  status.value = 'loading';
  try {
    await mountCard(stage.value!, () => createTexts(t));
    status.value = 'ready';
  } catch (error) {
    console.error(error);
    status.value = 'failed';
  }
}

onMounted(load);
onBeforeUnmount(unmountCard);

// Runs once the card is ready too, because preferences may have changed while it loaded or was closed.
// After the DOM update, when the page already has the colors of a new theme.
watch(
  [status, () => preferences.locale, () => preferences.theme],
  () => {
    if (status.value !== 'ready') return;
    setCardTexts(createTexts(t));
    syncCardColors();
  },
  { flush: 'post' },
);
</script>

<template>
  <div ref="stage" class="stage" :class="{ ready: status === 'ready' }" role="group" :aria-label="t('sagui.label')" />
  <!-- A canvas says nothing to screen readers and search engines, so they get the card's text here. -->
  <div class="visually-hidden">
    <p v-for="key in spokenTexts" :key="key">{{ t(key) }}</p>
  </div>
  <LoadingMessage v-if="status === 'loading'" />
  <div v-else-if="status === 'failed'" class="failed" role="alert">
    {{ t('sagui.failed') }}
    <button type="button" class="retry" @click="load">{{ t('sagui.retry') }}</button>
  </div>
</template>

<style scoped>
.stage {
  height: 100%;
  overflow: hidden;
  opacity: 0;
  transition: opacity 0.3s;
}

.stage.ready {
  opacity: 1;
}

/* Sagui sets a fixed size on its canvas, but follows along when that changes. */
.stage :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
  outline: none;
}

.stage:focus-within {
  box-shadow: inset 0 0 0 1px var(--accent);
}

.failed {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 16px;
  padding: 24px;
  color: var(--muted);
  font-size: 14px;
  text-align: center;
}

.retry {
  height: var(--control-height);
  padding: 0 14px;
  background: var(--accent);
  color: var(--on-accent);
  font-weight: 700;
}
</style>
