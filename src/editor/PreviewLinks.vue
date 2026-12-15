<script setup lang="ts">
import type { PreviewSource } from '@/files';

defineProps<{ links: PreviewSource['links'] }>();
</script>

<template>
  <nav class="links">
    <a v-for="link in links" :key="link.href" :href="link.href" target="_blank" rel="noopener">{{ link.label }}</a>
  </nav>
</template>

<style scoped>
.links {
  display: flex;
  gap: 14px;
}

a {
  color: var(--blue);
  text-underline-offset: 3px;
}

a:hover {
  color: var(--text);
}

@media (max-width: 760px), (max-height: 500px) {
  .links {
    gap: 0;
  }

  a {
    display: grid;
    place-items: center;
    height: 44px;
    padding: 0 8px;
  }
}
</style>
