import en from '@/content/trixdb/en.md?raw';
import pt from '@/content/trixdb/pt.md?raw';
import type { MarkdownFile } from './types';

export const trixdb: MarkdownFile = {
  id: 'trixdb',
  kind: 'markdown',
  path: 'vibe-projects/trixdb.md',
  source: { en, pt },
  preview: {
    title: 'trixdb.title',
    load: () => import('@/previews/trixdb/TrixdbPlayground.vue'),
    links: [{ label: 'GitHub', href: 'https://github.com/Levyks/trixdb' }],
  },
};
