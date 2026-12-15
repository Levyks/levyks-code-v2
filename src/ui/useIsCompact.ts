import { createSharedComposable, useMediaQuery } from '@vueuse/core';

/** Whether this is a phone, in either orientation. Style sheets repeat this query, so keep them equal. */
export const useIsCompact = createSharedComposable(() => useMediaQuery('(max-width: 760px), (max-height: 500px)'));
