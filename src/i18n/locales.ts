export type Locale = 'en' | 'pt';

export const localeNames: Record<Locale, string> = { en: 'English', pt: 'Português' };

/** Picks the visitor's first language that we speak, or English. */
export function detectLocale(languages: readonly string[] = navigator.languages): Locale {
  for (const language of languages) {
    const code = language.slice(0, 2).toLowerCase();
    if (code in localeNames) return code as Locale;
  }
  return 'en';
}
