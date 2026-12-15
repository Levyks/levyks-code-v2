import { describe, expect, it } from 'vitest';
import { evaluate, yearsSince } from './expressions';
import { parseInline, parseLine, splitLines } from './parse';
import { groupSections } from './sections';

describe('parseLine', () => {
  it.each([
    ['', { type: 'blank' }],
    ['# Title', { type: 'heading', level: 1, text: 'Title' }],
    ['## Section', { type: 'heading', level: 2, text: 'Section' }],
    ['![Me](me.webp)', { type: 'image', alt: 'Me', src: 'me.webp' }],
    ['<Preferences />', { type: 'embed', name: 'Preferences' }],
    ['- item', { type: 'listItem', children: [{ type: 'text', text: 'item' }] }],
    ['plain', { type: 'paragraph', children: [{ type: 'text', text: 'plain' }] }],
  ])('parses %j', (line, block) => {
    expect(parseLine(line)).toEqual(block);
  });
});

describe('parseInline', () => {
  it('keeps the text around formatted parts', () => {
    expect(parseInline('a **b** `c` [d](e) {f("g")}.')).toEqual([
      { type: 'text', text: 'a ' },
      { type: 'strong', text: 'b' },
      { type: 'text', text: ' ' },
      { type: 'code', text: 'c' },
      { type: 'text', text: ' ' },
      { type: 'link', text: 'd', href: 'e' },
      { type: 'text', text: ' ' },
      { type: 'expression', source: 'f("g")' },
      { type: 'text', text: '.' },
    ]);
  });
});

it('tells links to workspace files from links to the web', () => {
  expect(parseInline('[a](file:b)')).toEqual([{ type: 'fileLink', text: 'a', fileId: 'b' }]);
});

it('reads links to a topic in the preview', () => {
  expect(parseInline('[a](preview:b)')).toEqual([{ type: 'previewLink', text: 'a', topic: 'b' }]);
});

it('shows escaped characters as they are', () => {
  expect(parseInline('better\\* than all\\*')).toEqual([{ type: 'text', text: 'better* than all*' }]);
});

describe('groupSections', () => {
  const group = (source: string) =>
    groupSections(splitLines(source).map(parseLine)).map(({ start, blocks, besideImage }) => [start, blocks.length, besideImage]);

  it('puts lines right after an image beside it, until a blank line', () => {
    expect(group('![a](b)\n# Title\nText\n\nMore')).toEqual([
      [0, 3, true],
      [3, 2, false],
    ]);
  });

  it('leaves an image followed by a blank line on its own', () => {
    expect(group('Text\n![a](b)\n\nMore')).toEqual([[0, 4, false]]);
  });
});

describe('expressions', () => {
  it('counts a year only once its month arrives', () => {
    expect(yearsSince('2002-09', new Date(2026, 7, 31))).toBe(23);
    expect(yearsSince('2002-09', new Date(2026, 8, 1))).toBe(24);
  });

  it('calls known functions and nothing else', () => {
    expect(evaluate('yearsSince("2002-09")')).toBe(String(yearsSince('2002-09')));
    expect(() => evaluate('alert("hi")')).toThrow('Unknown expression');
    expect(() => evaluate('toString()')).toThrow('Unknown expression');
  });
});
