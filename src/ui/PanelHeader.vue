<script setup lang="ts">
defineProps<{ title: string }>();
</script>

<template>
  <header class="header">
    <h2>{{ title }}</h2>
    <slot />
  </header>
</template>

<style scoped>
.header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 30px;
  padding: 0 12px;
  color: var(--muted);
  font-size: 12px;
}

h2 {
  font-size: inherit;
  font-weight: 600;
}
</style>
