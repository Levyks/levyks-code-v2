import { useEventListener } from '@vueuse/core';
import type { Ref } from 'vue';

/**
 * Keeps an element scrolled to the bottom as it grows, until the visitor scrolls up or drags it.
 * Scrolling back to the bottom resumes it.
 */
export function useFollowBottom(scroller: Readonly<Ref<HTMLElement | null>>) {
  let isFollowing = true;
  let lastTop = 0;

  function release() {
    isFollowing = false;
  }

  function follow() {
    const element = scroller.value;
    if (!element || !isFollowing) return;
    element.scrollTop = element.scrollHeight;
    lastTop = element.scrollTop;
  }

  function restart() {
    isFollowing = true;
  }

  // Following happens many times a second, and would undo a gesture before it had scrolled anything.
  // So gestures count from their very start.
  useEventListener(scroller, 'wheel', ({ deltaY }) => deltaY < 0 && release(), { passive: true });
  useEventListener(scroller, 'touchmove', release, { passive: true });
  useEventListener(scroller, 'pointerdown', ({ target, offsetX }) => {
    const isOnScrollbar = target === scroller.value && offsetX >= scroller.value!.clientWidth;
    if (isOnScrollbar) release();
  });

  // Everything else that scrolls, like the keyboard, and the way back to the bottom.
  useEventListener(scroller, 'scroll', () => {
    const { scrollTop, clientHeight, scrollHeight } = scroller.value!;
    const isAtBottom = scrollHeight - clientHeight - scrollTop < 2;
    if (scrollTop < lastTop && !isAtBottom) release();
    if (scrollTop > lastTop && isAtBottom) isFollowing = true;
    lastTop = scrollTop;
  });

  return { follow, restart };
}
