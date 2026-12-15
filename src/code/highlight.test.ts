import { expect, it } from 'vitest';
import { sagui } from '@/files/sagui';
import { highlight } from './highlight';

it('tells token types apart', () => {
  const [line] = highlight(`pub fn card(x: &'static str) { View(1.5) } // "done"`, 'rust');
  const colored = line!.filter(({ type }) => type !== 'plain').map(({ text, type }) => [text, type]);
  expect(colored).toEqual([
    ['pub', 'keyword'],
    ['fn', 'keyword'],
    ['card', 'function'],
    ["'static", 'keyword'],
    ['str', 'type'],
    ['View', 'type'],
    ['1.5', 'number'],
    ['// "done"', 'comment'],
  ]);
});

it('keeps strings colored across lines', () => {
  const [first, second] = highlight('"one \\\n  two" x', 'rust');
  expect(first).toEqual([{ type: 'string', text: '"one \\' }]);
  expect(second![0]).toEqual({ type: 'string', text: '  two"' });
});

it('colors SQL in any case, and strings that are not closed yet', () => {
  const [line] = highlight("select nvl(a, 1) FROM t where b = 'oops", 'sql');
  const colored = line!.filter(({ type }) => type !== 'plain').map(({ text, type }) => [text, type]);
  expect(colored).toEqual([
    ['select', 'keyword'],
    ['nvl', 'function'],
    ['1', 'number'],
    ['FROM', 'keyword'],
    ['where', 'keyword'],
    ["'oops", 'string'],
  ]);
});

it('never changes the code it colors', () => {
  const text = highlight(sagui.source, 'rust')
    .map((line) => line.map((token) => token.text).join(''))
    .join('\n');
  expect(text).toBe(sagui.source.replaceAll('\r\n', '\n').trimEnd());
});
