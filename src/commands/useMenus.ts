import { computed } from 'vue';
import { entryFile, fileName, files } from '@/files';
import { useI18n } from '@/i18n';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import { useTabsStore } from '@/tabs/useTabsStore';
import { useLayoutStore } from '@/workbench/useLayoutStore';
import { useWorkbench } from '@/workbench/useWorkbench';

export type MenuItem =
  | { type: 'action'; label: string; run: () => void; disabled?: boolean }
  | { type: 'toggle'; label: string; checked: boolean; run: () => void }
  | { type: 'link'; label: string; href: string };

export interface Menu {
  id: string;
  label: string;
  items: MenuItem[];
}

/** The main menu, described as data. `MainMenu.vue` renders whatever is returned here. */
export function useMenus() {
  const { t } = useI18n();
  const layout = useLayoutStore();
  const playback = usePlaybackStore();
  const preferences = usePreferencesStore();
  const tabs = useTabsStore();
  const workbench = useWorkbench();

  return computed<Menu[]>(() => [
    {
      id: 'file',
      label: t('menu.file'),
      items: [
        ...files.map((file): MenuItem => ({
          type: 'action',
          label: fileName(file),
          run: () => workbench.openFile(file),
        })),
        {
          type: 'action',
          label: t('command.closeFile'),
          disabled: !tabs.activeId,
          run: () => tabs.activeId && tabs.close(tabs.activeId),
        },
      ],
    },
    {
      id: 'view',
      label: t('menu.view'),
      items: [
        { type: 'toggle', label: t('command.console'), checked: layout.panel, run: layout.togglePanel },
        { type: 'toggle', label: t('command.minimap'), checked: layout.minimap, run: layout.toggleMinimap },
        preferences.theme === 'dark'
          ? { type: 'action', label: t('command.lightTheme'), run: () => workbench.setTheme('light') }
          : { type: 'action', label: t('command.darkTheme'), run: () => workbench.setTheme('dark') },
      ],
    },
    {
      id: 'run',
      label: t('menu.run'),
      items: [
        playback.isPlaying
          ? { type: 'action', label: t('command.skip'), run: workbench.skipTyping }
          : {
              type: 'action',
              label: t('command.runFile', { name: fileName(entryFile) }),
              run: () => workbench.runFile(entryFile),
            },
      ],
    },
    {
      id: 'help',
      label: t('menu.help'),
      items: [
        { type: 'link', label: t('command.source'), href: 'https://github.com/Levyks/levyks-code-v2' },
        { type: 'link', label: 'GitHub', href: 'https://github.com/Levyks' },
        { type: 'link', label: 'LinkedIn', href: 'https://www.linkedin.com/in/levybarbosa/' },
      ],
    },
  ]);
}
