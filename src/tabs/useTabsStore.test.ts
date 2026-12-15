import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { useTabsStore } from './useTabsStore';

vi.mock('@/files', () => {
  const files = ['a', 'b', 'c', 'd'].map((id) => ({ id, kind: 'markdown', path: `${id}.md` }));
  return { findFile: (id: string | null) => files.find((file) => file.id === id) };
});

function openTabs(...ids: string[]) {
  const tabs = useTabsStore();
  ids.forEach(tabs.open);
  return tabs;
}

beforeEach(() => {
  localStorage.clear();
  setActivePinia(createPinia());
});

describe('opening', () => {
  it('focuses the opened file', () => {
    const tabs = openTabs('a', 'b');
    expect(tabs.openIds).toEqual(['a', 'b']);
    expect(tabs.activeId).toBe('b');
  });

  it('focuses the existing tab instead of opening a file twice', () => {
    const tabs = openTabs('a', 'b', 'a');
    expect(tabs.openIds).toEqual(['a', 'b']);
    expect(tabs.activeId).toBe('a');
  });

  it('places new tabs next to the active one', () => {
    expect(openTabs('a', 'b', 'a', 'c').openIds).toEqual(['a', 'c', 'b']);
  });

  it('ignores files that do not exist', () => {
    expect(openTabs('nope').openIds).toEqual([]);
  });
});

describe('closing', () => {
  it('falls back to the most recently used tab', () => {
    const tabs = openTabs('a', 'b', 'c', 'a');
    tabs.close('a');
    expect(tabs.activeId).toBe('c');
  });

  it('keeps the active tab when closing another', () => {
    const tabs = openTabs('a', 'b');
    tabs.close('a');
    expect(tabs.activeId).toBe('b');
  });

  it('closes the others, then all', () => {
    const tabs = openTabs('a', 'b', 'c');
    tabs.closeOthers('b');
    expect(tabs.openIds).toEqual(['b']);
    expect(tabs.activeId).toBe('b');
    tabs.closeAll();
    expect(tabs.openIds).toEqual([]);
    expect(tabs.activeId).toBeNull();
  });
});

describe('moving', () => {
  it.each([
    ['a', 2, ['b', 'c', 'a']],
    ['c', 0, ['c', 'a', 'b']],
    ['a', 99, ['b', 'c', 'a']],
    ['c', -1, ['c', 'a', 'b']],
  ])('moves %s to %i', (id, index, expected) => {
    const tabs = openTabs('a', 'b', 'c');
    tabs.move(id, index);
    expect(tabs.openIds).toEqual(expected);
  });
});

describe('restoring', () => {
  it('brings back tabs from the last visit', async () => {
    openTabs('a', 'b', 'a');
    await nextTick();
    setActivePinia(createPinia());
    const restored = useTabsStore();
    expect(restored.openIds).toEqual(['a', 'b']);
    expect(restored.activeId).toBe('a');
  });

  it('drops tabs whose file no longer exists', () => {
    localStorage.setItem('levyks:tabs', '["gone","b"]');
    localStorage.setItem('levyks:recent-tabs', '["gone"]');
    const tabs = useTabsStore();
    expect(tabs.openIds).toEqual(['b']);
    expect(tabs.activeId).toBe('b');
  });
});
