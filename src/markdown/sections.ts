import type { Block } from './parse';

export interface Section {
  /** Index of the section's first line. */
  start: number;
  blocks: Block[];
  /** Whether the section opens with an image that its other lines sit beside. */
  besideImage: boolean;
}

/**
 * Groups lines for layout. Lines that follow an image without a blank line in between
 * are shown beside it, which plain Markdown has no syntax for.
 */
export function groupSections(blocks: Block[]): Section[] {
  const sections: Section[] = [];

  blocks.forEach((block, index) => {
    const startsImageSection = block.type === 'image' && isText(blocks[index + 1]);
    const current = sections.at(-1);
    const endsImageSection = current?.besideImage && !isText(block);

    if (!current || startsImageSection || endsImageSection) {
      sections.push({ start: index, blocks: [block], besideImage: startsImageSection });
    } else {
      current.blocks.push(block);
    }
  });

  return sections;
}

function isText(block: Block | undefined): boolean {
  return block !== undefined && ['heading', 'paragraph', 'listItem'].includes(block.type);
}
