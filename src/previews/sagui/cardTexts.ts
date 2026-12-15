import type { useI18n, MessageKey } from '@/i18n';
import { Texts } from '../../../crates/sagui-card/pkg/sagui_card';

/** The fields of the struct, without the methods that wasm-bindgen adds to it. */
type TextName = { [Key in keyof Texts]: Texts[Key] extends string ? Key : never }[keyof Texts];

/** Typed against the Rust struct, so a text added there has to be added here too. */
const messages: Record<TextName, MessageKey> = {
  tagline: 'sagui.card.tagline',
  why: 'sagui.card.why',
  how: 'sagui.card.how',
  proof: 'sagui.card.proof',
  cafune: 'sagui.card.cafune',
  tufts: 'sagui.card.tufts',
};

/** Creates the Rust struct with every text in the current language. The module must be initialized. */
export function createTexts(t: ReturnType<typeof useI18n>['t']): Texts {
  const texts = new Texts();
  for (const name of Object.keys(messages) as TextName[]) texts[name] = t(messages[name]);
  return texts;
}
