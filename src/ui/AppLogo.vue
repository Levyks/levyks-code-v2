<template>
  <svg viewBox="0 0 30 30" aria-hidden="true">
    <path class="sail" d="M8 2C20 6 25 14 26 21H8Z" />
    <path class="sea" d="M3 26H27" />
  </svg>
</template>

<style scoped>
.sail {
  fill: var(--logo-sail, var(--accent));
}

.sea {
  stroke: var(--logo-sea, currentColor);
  stroke-width: 3;
}
</style>
