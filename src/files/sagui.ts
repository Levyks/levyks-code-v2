import source from '../../crates/sagui-card/src/sagui.rs?raw';
import type { CodeFile } from './types';

/** The source comes straight from the crate that the preview is compiled from. */
export const sagui: CodeFile = {
  id: 'sagui',
  kind: 'code',
  path: 'vibe-projects/sagui.rs',
  language: 'rust',
  source,
  preview: {
    title: 'preview.title',
    load: () => import('@/previews/sagui/SaguiPreview.vue'),
    links: [
      { label: 'Docs', href: 'https://levyks.github.io/sagui/' },
      { label: 'GitHub', href: 'https://github.com/Levyks/sagui' },
    ],
  },
};
