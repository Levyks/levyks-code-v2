<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from '@/i18n';
import { localeNames, type Locale } from '@/i18n/locales';
import ChoiceGroup from '@/ui/ChoiceGroup.vue';
import { useWorkbench } from '@/workbench/useWorkbench';
import PreferenceRow from './PreferenceRow.vue';
import { usePreferencesStore, type Theme } from './usePreferencesStore';

const { t } = useI18n();
const preferences = usePreferencesStore();
const workbench = useWorkbench();

const themeOptions = computed<{ value: Theme; label: string }[]>(() => [
  { value: 'dark', label: t('preferences.dark') },
  { value: 'light', label: t('preferences.light') },
]);
const localeOptions = Object.entries(localeNames).map(([value, label]) => ({ value: value as Locale, label }));
</script>

<template>
  <section class="preferences" :aria-label="t('preferences.title')">
    <PreferenceRow
      :label="t('preferences.theme')"
      :note="t(preferences.theme === 'dark' ? 'preferences.darkNote' : 'preferences.lightNote')"
    >
      <ChoiceGroup
        :label="t('preferences.theme')"
        :options="themeOptions"
        :model-value="preferences.theme"
        @update:model-value="workbench.setTheme"
      />
    </PreferenceRow>
    <PreferenceRow :label="t('preferences.locale')" :note="t('preferences.localeNote')">
      <ChoiceGroup
        :label="t('preferences.locale')"
        :options="localeOptions"
        :model-value="preferences.locale"
        @update:model-value="workbench.setLocale"
      />
    </PreferenceRow>
  </section>
</template>

<style scoped>
.preferences {
  max-width: 620px;
  border: 1px solid var(--line);
  background: var(--side);
  font-size: 13px;
  font-variation-settings: var(--sans);
}
</style>
