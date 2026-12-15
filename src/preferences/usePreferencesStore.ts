import { useLocalStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import { computed, watchEffect } from 'vue';
import { detectLocale, type Locale } from '@/i18n/locales';

export type Theme = 'dark' | 'light';

interface StoredPreferences {
  theme: Theme;
  locale: Locale;
  sound: boolean;
}

export const usePreferencesStore = defineStore('preferences', () => {
  const stored = useLocalStorage<StoredPreferences>(
    'levyks:preferences',
    { theme: 'dark', locale: detectLocale(), sound: true },
    { mergeDefaults: true },
  );

  function preference<Key extends keyof StoredPreferences>(key: Key) {
    return computed<StoredPreferences[Key]>({
      get: () => stored.value[key],
      set: (value) => {
        stored.value[key] = value;
      },
    });
  }

  const theme = preference('theme');
  const locale = preference('locale');
  const sound = preference('sound');

  watchEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme.value;
    // Colors the browser's own bars on phones.
    const barColor = getComputedStyle(root).getPropertyValue('--top').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', barColor);
    root.lang = locale.value === 'pt' ? 'pt-BR' : 'en';
  });

  return { theme, locale, sound };
});
