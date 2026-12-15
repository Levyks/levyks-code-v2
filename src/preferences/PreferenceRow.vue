<script setup lang="ts">
defineProps<{ label: string; note: string }>();
</script>

<template>
  <div class="row">
    <div>
      <div class="label">{{ label }}</div>
      <div class="note">{{ note }}</div>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px 20px;
  padding: 11px 14px;
  line-height: 18px;
}

.row + .row {
  border-top: 1px solid var(--line);
}

.label {
  font-size: 14px;
  font-weight: 700;
}

.note {
  color: var(--muted);
}

@media (max-width: 760px), (max-height: 500px) {
  .row {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
