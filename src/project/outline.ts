import type { FileKind } from '@/files';
import { parseLine } from '@/markdown/parse';

export interface OutlineEntry {
  /** What the entry is in its language, like `##` or `fn`. */
  marker: string;
  text: string;
  depth: number;
  line: number;
}

type Landmark = Omit<OutlineEntry, 'line'>;

const findLandmark: Record<FileKind, (source: string) => Landmark | null> = {
  markdown(source) {
    const block = parseLine(source);
    if (block.type !== 'heading') return null;
    return { marker: '#'.repeat(block.level), text: block.text, depth: block.level - 1 };
  },
  code(source) {
    const [, marker, text] = /^(?:pub )?(fn|enum|struct|trait) (\w+)/.exec(source) ?? [];
    return marker && text ? { marker, text, depth: 0 } : null;
  },
};

/** The landmarks of a file: headings in Markdown, top-level definitions in code. */
export function outlineOf(kind: FileKind, lines: string[]): OutlineEntry[] {
  return lines.flatMap((source, index) => {
    const landmark = findLandmark[kind](source);
    return landmark ? [{ ...landmark, line: index + 1 }] : [];
  });
}
