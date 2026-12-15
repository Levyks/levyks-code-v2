import type { Keystroke } from './keystrokes';

export interface TypedPosition {
  /** Zero-based line the cursor is on. The lines before it are complete. */
  line: number;
  /** Raw text of the current line so far. */
  buffer: string;
}

interface TypewriterOptions {
  keystrokes: Keystroke[];
  startDelay?: number;
  onKeystroke: (keystroke: Keystroke, position: TypedPosition) => void;
  onFinish: () => void;
}

export function applyKeystroke({ line, buffer }: TypedPosition, keystroke: Keystroke): TypedPosition {
  switch (keystroke.type) {
    case 'insert':
      return { line, buffer: buffer + keystroke.text };
    case 'delete':
      return { line, buffer: buffer.slice(0, -1) };
    case 'enter':
      return { line: line + 1, buffer: '' };
  }
}

/**
 * Plays keystrokes in real time. Returns a function that stops it.
 *
 * Timers always fire a little late, which adds up to seconds over hundreds of keystrokes.
 * So each keystroke has a due time, and a late timer plays everything that is due by then.
 */
export function startTypewriter(options: TypewriterOptions): () => void {
  const { keystrokes, startDelay = 400, onKeystroke, onFinish } = options;
  let position: TypedPosition = { line: 0, buffer: '' };
  let index = 0;
  let dueAt = performance.now() + startDelay;
  let timer = setTimeout(playDue, startDelay);

  function playDue() {
    while (index < keystrokes.length && dueAt <= performance.now()) {
      const keystroke = keystrokes[index++]!;
      position = applyKeystroke(position, keystroke);
      onKeystroke(keystroke, position);
      dueAt += keystroke.pause;
    }
    if (index === keystrokes.length) onFinish();
    else timer = setTimeout(playDue, dueAt - performance.now());
  }

  return () => clearTimeout(timer);
}
