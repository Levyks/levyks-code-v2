import type { Component } from 'vue';
import PreferencesPanel from '@/preferences/PreferencesPanel.vue';

/** Components that Markdown can use as `<Name />` on a line of its own. */
export const embeds: Record<string, Component> = {
  Preferences: PreferencesPanel,
};
