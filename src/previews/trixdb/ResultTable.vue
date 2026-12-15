<script setup lang="ts">
import type { Column } from './protocol';

defineProps<{ columns: Column[]; rows: (string | null)[][] }>();
</script>

<template>
  <div class="scroller">
    <table>
      <thead>
        <tr>
          <th v-for="(column, position) in columns" :key="position" scope="col">{{ column.name }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="index">
          <td v-for="(value, position) in row" :key="position" :class="{ number: columns[position]?.isNumber }">
            <span v-if="value === null" class="null">(null)</span>
            <template v-else>{{ value }}</template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.scroller {
  overflow-x: auto;
}

table {
  min-width: 100%;
  border-collapse: collapse;
  font-size: 13px;
  font-variation-settings: var(--mono);
  line-height: 20px;
  white-space: nowrap;
}

th,
td {
  padding: 5px 12px;
  border-bottom: 1px solid var(--line);
  text-align: left;
}

th {
  background: var(--side);
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
}

tbody tr:hover {
  background: color-mix(in srgb, var(--hover) 45%, transparent);
}

.number {
  color: var(--peach);
}

.null {
  color: var(--muted);
}
</style>
