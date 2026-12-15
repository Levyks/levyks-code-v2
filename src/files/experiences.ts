import en from '@/content/experiences/en.md?raw';
import pt from '@/content/experiences/pt.md?raw';
import type { MarkdownFile } from './types';

export const experiences: MarkdownFile = {
  id: 'experiences',
  kind: 'markdown',
  path: 'experiences.md',
  source: { en, pt },
};
