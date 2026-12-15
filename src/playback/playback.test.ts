import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { readme } from '@/files/readme';
import { splitLines } from '@/markdown/parse';
import { usePreferencesStore } from '@/preferences/usePreferencesStore';
import { useTabsStore } from '@/tabs/useTabsStore';
import { buildKeystrokes, type Keystroke } from './keystrokes';
import { applyKeystroke, startTypewriter } from './typewriter';
import { usePlaybackStore } from './usePlaybackStore';

vi.mock('./typingSound', () => ({ createTypingSound: () => ({ start() {}, setAudible() {}, stop() {} }) }));

/** The text each line ends up with after replaying its keystrokes. */
function replay(keystrokes: Keystroke[]): string[] {
  const lines: string[] = [];
  let position = { line: 0, buffer: '' };
  for (const keystroke of keystrokes) {
    if (keystroke.type === 'enter') lines.push(position.buffer);
    position = applyKeystroke(position, keystroke);
  }
  return lines;
}

describe('keystrokes', () => {
  it.each(['en', 'pt'] as const)('reproduce the %s README exactly, typo included', (locale) => {
    const lines = splitLines(readme.source[locale]);
    const keystrokes = buildKeystrokes(lines, readme.performance!.typos[locale]);
    expect(keystrokes.some(({ type }) => type === 'delete')).toBe(true);
    expect(replay(keystrokes)).toEqual(lines);
  });

  it.each(['en', 'pt'] as const)('take a reasonable time to play in %s', (locale) => {
    const keystrokes = buildKeystrokes(splitLines(readme.source[locale]), readme.performance!.typos[locale], () => 0.5);
    const seconds = keystrokes.reduce((total, { pause }) => total + pause, 0) / 1000;
    expect(seconds).toBeGreaterThan(8);
    expect(seconds).toBeLessThan(23);
  });

  it('speed up after the opening when a file is long', () => {
    const duration = (strokes: Keystroke[]) => strokes.reduce((total, { pause }) => total + pause, 0);
    const line = 'Some sentence that goes on for a while. ';
    const short = buildKeystrokes([line], [], () => 0.5);
    const long = buildKeystrokes(Array(200).fill(line), [], () => 0.5);
    expect(long.slice(0, short.length)).toEqual(short);
    expect(duration(long)).toBeLessThan(23_000);
  });

  it('paste URLs in one go', () => {
    expect(buildKeystrokes(['[x](https://x.dev)'])).toContainEqual(
      expect.objectContaining({ type: 'insert', text: 'https://x.dev' }),
    );
  });

  it('flag the brace that completes an expression', () => {
    const completed = buildKeystrokes(['I am {age("x")} now']).filter((stroke) => 'completes' in stroke);
    expect(completed).toEqual([expect.objectContaining({ text: '}', completes: 'age("x")' })]);
  });
});

describe('typewriter', () => {
  afterEach(() => vi.useRealTimers());

  it('catches up when timers fire late', () => {
    vi.useFakeTimers();
    const typed: string[] = [];
    const keystrokes = [...'abcd'].map((text): Keystroke => ({ type: 'insert', text, pause: 10 }));
    startTypewriter({ keystrokes, startDelay: 0, onKeystroke: (_, { buffer }) => typed.push(buffer), onFinish() {} });

    // The first timer fires 25 ms late, by when three keystrokes are due.
    const clock = vi.spyOn(performance, 'now').mockReturnValue(performance.now() + 25);
    vi.advanceTimersToNextTimer();
    clock.mockRestore();
    expect(typed).toEqual(['a', 'ab', 'abc']);
    vi.runAllTimers();
    expect(typed).toEqual(['a', 'ab', 'abc', 'abcd']);
  });
});

describe('playback', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    setActivePinia(createPinia());
  });
  afterEach(() => vi.useRealTimers());

  function play() {
    const playback = usePlaybackStore();
    useTabsStore().open(readme.id);
    playback.play(readme);
    return playback;
  }

  it('finishes on its own and remembers the file was played', () => {
    const playback = play();
    expect(playback.isPlaying).toBe(true);
    vi.runAllTimers();
    expect(playback.isPlaying).toBe(false);
    expect(playback.hasPlayed(readme.id)).toBe(true);
  });

  it.each([
    ['its tab is closed', () => useTabsStore().close(readme.id)],
    ['the language changes', () => (usePreferencesStore().locale = 'pt')],
  ])('stops when %s', async (_, interrupt) => {
    const playback = play();
    await nextTick();
    vi.advanceTimersByTime(1000);
    expect(playback.isPlaying).toBe(true);
    interrupt();
    await nextTick();
    expect(playback.isPlaying).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
});
