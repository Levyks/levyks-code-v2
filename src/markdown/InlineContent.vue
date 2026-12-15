<script setup lang="ts">
import ExpressionValue from './ExpressionValue.vue';
import FileLink from './FileLink.vue';
import PreviewLink from './PreviewLink.vue';
import type { Inline } from './parse';

defineProps<{ nodes: Inline[] }>();
</script>

<template>
  <template v-for="(node, index) in nodes" :key="index">
    <strong v-if="node.type === 'strong'">{{ node.text }}</strong>
    <code v-else-if="node.type === 'code'">{{ node.text }}</code>
    <a v-else-if="node.type === 'link'" :href="node.href" target="_blank" rel="noopener">{{ node.text }}</a>
    <FileLink v-else-if="node.type === 'fileLink'" :file-id="node.fileId" :text="node.text" />
    <PreviewLink v-else-if="node.type === 'previewLink'" :topic="node.topic" :text="node.text" />
    <ExpressionValue v-else-if="node.type === 'expression'" :source="node.source" />
    <template v-else>{{ node.text }}</template>
  </template>
</template>

<style scoped>
strong {
  font-weight: 800;
}

code {
  color: var(--pink);
  font-variation-settings: var(--mono);
  font-size: 14px;
}

a {
  color: var(--blue);
  font-weight: 700;
  text-underline-offset: 3px;
}

a:hover {
  color: var(--text);
}
</style>
