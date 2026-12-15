<template>
  <!-- Coordinates match the glasses in levy.webp. Replacing the photo means redrawing these. -->
  <svg class="lenses" viewBox="0 0 1040 1040" aria-hidden="true">
    <circle cx="524" cy="513" r="77" />
    <circle cx="734" cy="555" r="77" />
    <path d="M478 478l34-16M688 520l34-16" />
  </svg>
</template>

<style scoped>
/* Transition lenses: clear indoors, dark as soon as the light theme hits them. */
.lenses {
  opacity: 0;
  fill: #14121f;
  fill-opacity: 0.93;
  stroke: #fff;
  stroke-linecap: round;
  stroke-width: 0;
  transition: opacity 1.2s ease-in;
}

path {
  stroke-width: 11;
}

:root[data-theme='light'] .lenses {
  opacity: 1;
}
</style>
