/** A word to get wrong on purpose, once, and then fix. */
export interface Typo {
  word: string;
  typedAs: string;
}

/** One action at the keyboard, and how long to wait after it, in milliseconds. */
export type Keystroke = { pause: number } & (
  | {
      type: 'insert';
      text: string;
      /** Source of the expression this closing brace completes. */
      completes?: string;
    }
  | { type: 'delete' }
  | { type: 'enter' }
);

const PAUSE = {
  key: 5,
  keyJitter: 11,
  space: 7,
  punctuation: 38,
  paste: 92,
  delete: 58,
  noticeTypo: 200,
  readResult: 830,
  endOfLine: 85,
  enter: 115,
  enterJitter: 60,
  blankLine: 110,
};

/** The opening plays at a natural pace. After it, typing speeds up as much as needed to end on time. */
const NATURAL_DURATION = 6_000;
const MAX_DURATION = 22_000;

/** Converts finished Markdown lines into the keystrokes that would produce them. */
export function buildKeystrokes(lines: string[], typos: Typo[] = [], random = Math.random): Keystroke[] {
  const pendingTypos = [...typos];

  const keystrokes = lines.flatMap((line): Keystroke[] => {
    const strokes = splitPastes(line).flatMap(({ text, pasted }): Keystroke[] => {
      if (pasted) return [{ type: 'insert', text, pause: PAUSE.paste }];

      const typo = pendingTypos.find(({ word }) => text.includes(word));
      if (!typo) return typeText(text, random);

      pendingTypos.splice(pendingTypos.indexOf(typo), 1);
      const start = text.indexOf(typo.word);
      return [
        ...typeText(text.slice(0, start), random),
        ...typeTypo(typo, random),
        ...typeText(text.slice(start + typo.word.length), random),
      ];
    });

    markExpressions(strokes);
    const lastStroke = strokes.at(-1);
    if (lastStroke) lastStroke.pause += PAUSE.endOfLine;
    const enterPause = line ? PAUSE.enter + random() * PAUSE.enterJitter : PAUSE.blankLine;
    return [...strokes, { type: 'enter', pause: enterPause }];
  });
  return fitDuration(keystrokes);
}

/** Keeps long files from taking forever, no matter how much is written in them. */
function fitDuration(keystrokes: Keystroke[]): Keystroke[] {
  const total = keystrokes.reduce((sum, { pause }) => sum + pause, 0);
  if (total <= MAX_DURATION) return keystrokes;

  const speed = (MAX_DURATION - NATURAL_DURATION) / (total - NATURAL_DURATION);
  let elapsed = 0;
  return keystrokes.map((keystroke) => {
    const isOpening = elapsed < NATURAL_DURATION;
    elapsed += keystroke.pause;
    return isOpening ? keystroke : { ...keystroke, pause: keystroke.pause * speed };
  });
}

/** Nobody types URLs by hand, so link and image targets arrive in one go. */
function splitPastes(line: string): { text: string; pasted: boolean }[] {
  return line
    .split(/(?<=\]\()([^)]+)(?=\))/)
    .map((text, index) => ({ text, pasted: index % 2 === 1 }))
    .filter(({ text }) => text);
}

function typeText(text: string, random: () => number): Keystroke[] {
  return [...text].map((char) => ({
    type: 'insert',
    text: char,
    pause:
      PAUSE.key +
      random() * PAUSE.keyJitter +
      (char === ' ' ? PAUSE.space : 0) +
      (/[.,:]/.test(char) ? PAUSE.punctuation : 0),
  }));
}

/** Types the wrong word, notices, deletes back to where it went wrong, and fixes it. */
function typeTypo({ word, typedAs }: Typo, random: () => number): Keystroke[] {
  let matching = 0;
  while (matching < word.length && word[matching] === typedAs[matching]) matching++;

  const wrong = typeText(typedAs, random);
  wrong.at(-1)!.pause = PAUSE.noticeTypo;
  const deletions = Array.from(
    { length: typedAs.length - matching },
    (): Keystroke => ({ type: 'delete', pause: PAUSE.delete }),
  );
  return [...wrong, ...deletions, ...typeText(word.slice(matching), random)];
}

/** Holds still after an expression closes, so its result can be read. */
function markExpressions(strokes: Keystroke[]): void {
  let source: string | null = null;

  for (const stroke of strokes) {
    if (stroke.type !== 'insert') continue;
    if (stroke.text === '{') {
      source = '';
    } else if (source !== null && stroke.text === '}') {
      stroke.completes = source;
      stroke.pause = PAUSE.readResult;
      source = null;
    } else if (source !== null) {
      source += stroke.text;
    }
  }
}
