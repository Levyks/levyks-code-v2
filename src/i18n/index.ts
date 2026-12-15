import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import type { Locale } from './locales';
import { en, type Messages } from './messages/en';
import { pt } from './messages/pt';

export type MessageKey = keyof Messages;

const messages: Record<Locale, Messages> = { en, pt };

/** `t` reads the current locale, so anything rendered with it updates when the language changes. */
export function useI18n() {
  const preferences = usePreferencesStore();

  function t(key: MessageKey, params: Record<string, string | number> = {}): string {
    return messages[preferences.locale][key].replace(/\{(\w+)\}/g, (_, name: string) => String(params[name] ?? ''));
  }

  return { t };
}
