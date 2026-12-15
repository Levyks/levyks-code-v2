import recordingUrl from '@/assets/typing.mp3';

/** Loud enough to notice, quiet enough to forget. */
const VOLUME = 0.08;
/** How quickly the sound fades in and out, in seconds. Anything abrupt would click. */
const FADE = 0.05;

/**
 * A soft recording of real typing that runs while keys are being pressed.
 * One click per keystroke would be far too many: the cursor is faster than any human.
 */
export function createTypingSound() {
  let recording: HTMLAudioElement | undefined;
  let context: AudioContext | undefined;
  let gain: GainNode | undefined;
  let pauseTimer: ReturnType<typeof setTimeout> | undefined;

  /** Must be called from a user gesture, or the browser keeps it muted. */
  function start() {
    clearTimeout(pauseTimer);
    if (!context) {
      context = new AudioContext();
      recording = new Audio(recordingUrl);
      recording.loop = true;
      gain = new GainNode(context, { gain: 0 });
      context.createMediaElementSource(recording).connect(gain).connect(context.destination);
    }
    void context.resume();
    // A blocked or failed sound is no reason to interrupt the show.
    recording?.play().catch(() => {});
  }

  /** Fades in while typing and out during pauses. */
  function setAudible(audible: boolean) {
    if (context) gain?.gain.setTargetAtTime(audible ? VOLUME : 0, context.currentTime, FADE);
  }

  function stop() {
    setAudible(false);
    // Waits for the fade to be over, which takes about five times its length.
    pauseTimer = setTimeout(() => recording?.pause(), FADE * 5 * 1000);
  }

  return { start, setAudible, stop };
}
