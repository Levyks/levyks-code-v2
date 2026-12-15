import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { entryFile } from '@/files';
import { usePlaybackStore } from '@/playback/usePlaybackStore';
import { useConsoleStore } from '@/console/useConsoleStore';
import { useTabsStore } from '@/tabs/useTabsStore';
import { useWorkbench } from './useWorkbench';

vi.mock('@/playback/typingSound', () => ({ createTypingSound: () => ({ start() {}, setAudible() {}, stop() {} }) }));

const motion = vi.hoisted(() => ({ value: 'no-preference' }));
vi.mock('@vueuse/core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@vueuse/core')>()),
  usePreferredReducedMotion: () => motion,
}));

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  setActivePinia(createPinia());
});
afterEach(() => vi.useRealTimers());

it('waits for the visitor, then types the entry file on first open', () => {
  motion.value = 'no-preference';
  const workbench = useWorkbench();
  workbench.start();
  expect(useTabsStore().activeId).toBeNull();
  workbench.openFile(entryFile);
  expect(usePlaybackStore().isPlaying).toBe(true);
});

it('starts with the entry file already typed under reduced motion, and can still run it', () => {
  motion.value = 'reduce';
  const workbench = useWorkbench();
  workbench.start();
  expect(useTabsStore().activeId).toBe(entryFile.id);
  expect(usePlaybackStore().isPlaying).toBe(false);
  workbench.runFile(entryFile);
  expect(usePlaybackStore().isPlaying).toBe(true);
});

it('follows links to files, and says so when one is not written yet', () => {
  const workbench = useWorkbench();
  workbench.followLink('not-yet');
  expect(useTabsStore().activeId).toBeNull();
  expect(useConsoleStore().entries.at(-1)).toEqual({ type: 'info', message: 'console.unwrittenFile' });
  workbench.followLink(entryFile.id);
  expect(useTabsStore().activeId).toBe(entryFile.id);
});
