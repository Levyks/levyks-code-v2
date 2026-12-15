<script setup lang="ts">
import type { Token } from './highlight';

defineProps<{ tokens: Token[] }>();
</script>

<template>
  <span v-for="(token, index) in tokens" :key="index" :class="token.type">{{ token.text }}</span>
</template>

<style scoped>
.comment {
  color: var(--muted);
}

.string {
  color: var(--green);
}

.keyword {
  color: var(--pink);
}

.number,
.type {
  color: var(--peach);
}

.function {
  color: var(--blue);
}
</style>
