<script setup lang="ts">
defineProps<{
  title?: string
}>()
</script>

<template>
  <details class="fold">
    <summary>{{ title ?? '怎么算的' }}</summary>
    <div class="body">
      <slot />
    </div>
  </details>
</template>

<style scoped>
.fold {
  margin: 8px 0 16px;
  font-size: 13px;
  color: var(--ink-soft);
}

summary {
  cursor: pointer;
  color: var(--copper);
  list-style: none;
}

summary::-webkit-details-marker {
  display: none;
}

summary::before {
  content: '▸ ';
}

details[open] summary::before {
  content: '▾ ';
}

.body {
  margin-top: 8px;
  padding: 10px 12px;
  background: var(--white);
  border: 1px dashed var(--line);
  color: var(--ink);
  line-height: 1.55;
}

.body :deep(p) {
  margin: 0 0 8px;
}

.body :deep(p:last-child) {
  margin-bottom: 0;
}

.body :deep(code) {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 12.5px;
  background: var(--chip);
  padding: 1px 4px;
}
</style>
