/**
 * A line-oriented Markdown parser. The editor shows one row per source line,
 * so every line parses on its own and there are no multi-line blocks.
 */
export type Inline =
  | { type: 'text'; text: string }
  | { type: 'strong'; text: string }
  | { type: 'code'; text: string }
  | { type: 'link'; text: string; href: string }
  /** Written as `[text](file:id)`, with the id of a workspace file. */
  | { type: 'fileLink'; text: string; fileId: string }
  /** Written as `[text](preview:topic)`. Shows something in the preview beside the file. */
  | { type: 'previewLink'; text: string; topic: string }
  | { type: 'expression'; source: string };

export type Block =
  | { type: 'blank' }
  | { type: 'heading'; level: 1 | 2; text: string }
  | { type: 'listItem'; children: Inline[] }
  | { type: 'image'; alt: string; src: string }
  | { type: 'embed'; name: string }
  | { type: 'paragraph'; children: Inline[] };

const INLINE_PATTERN =
  /\*\*(?<strong>.+?)\*\*|`(?<code>.+?)`|\[(?<link>.+?)\]\((?<href>.+?)\)|\{(?<expression>.+?)\}/g;

export function parseInline(source: string): Inline[] {
  const nodes: Inline[] = [];
  let end = 0;

  for (const match of source.matchAll(INLINE_PATTERN)) {
    if (match.index > end) nodes.push({ type: 'text', text: unescape(source.slice(end, match.index)) });
    nodes.push(toInline(match.groups!));
    end = match.index + match[0].length;
  }

  if (end < source.length) nodes.push({ type: 'text', text: unescape(source.slice(end)) });
  return nodes;
}

/** A backslash keeps the character after it from meaning anything, as in `\\*`. */
function unescape(text: string): string {
  return text.replace(/\\([*`[\]{}])/g, '$1');
}

function toInline({ strong, code, link, href, expression }: Record<string, string | undefined>): Inline {
  if (strong) return { type: 'strong', text: strong };
  if (code) return { type: 'code', text: code };
  if (link && href?.startsWith('file:')) return { type: 'fileLink', text: link, fileId: href.slice('file:'.length) };
  if (link && href?.startsWith('preview:')) {
    return { type: 'previewLink', text: link, topic: href.slice('preview:'.length) };
  }
  if (link) return { type: 'link', text: link, href: href! };
  return { type: 'expression', source: expression! };
}

export function parseLine(line: string): Block {
  if (!line.trim()) return { type: 'blank' };

  const heading = /^(##?) (.+)$/.exec(line);
  if (heading) return { type: 'heading', level: heading[1] === '#' ? 1 : 2, text: heading[2]! };

  const image = /^!\[(.*)\]\((.+)\)$/.exec(line);
  if (image) return { type: 'image', alt: image[1]!, src: image[2]! };

  const embed = /^<(\w+) \/>$/.exec(line);
  if (embed) return { type: 'embed', name: embed[1]! };

  if (line.startsWith('- ')) return { type: 'listItem', children: parseInline(line.slice(2)) };
  return { type: 'paragraph', children: parseInline(line) };
}

export function splitLines(source: string): string[] {
  return source.trimEnd().split(/\r?\n/);
}
