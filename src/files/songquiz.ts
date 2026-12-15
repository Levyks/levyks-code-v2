import en from '@/content/songquiz/en.md?raw';
import pt from '@/content/songquiz/pt.md?raw';
import type { MarkdownFile } from './types';

export const songquiz: MarkdownFile = {
  id: 'songquiz',
  kind: 'markdown',
  path: 'handmade-projects/songquiz.md',
  source: { en, pt },
};
