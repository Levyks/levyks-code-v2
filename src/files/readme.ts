import en from '@/content/readme/en.md?raw';
import pt from '@/content/readme/pt.md?raw';
import type { MarkdownFile } from './types';

export const readme: MarkdownFile = {
  id: 'readme',
  kind: 'markdown',
  path: 'README.md',
  source: { en, pt },
  performance: {
    typos: {
      en: [{ word: 'developer', typedAs: 'develpoer' }],
      pt: [{ word: 'desenvolvedor', typedAs: 'desenvolvedro' }],
    },
  },
};
