<script setup lang="ts">
defineProps<{
  title?: string
}>()
</script>

<template>
  <details class="fold">
    <summary>
      <span>{{ title ?? '计算公式与依据' }}</span>
      <svg class="chev" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 8l4 4 4-4" />
      </svg>
    </summary>
    <div class="body">
      <slot />
    </div>
  </details>
</template>

<style scoped>
.fold {
  margin-top: 14px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
}

summary {
  padding: 12px 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-2);
  list-style: none;
}

summary::-webkit-details-marker {
  display: none;
}

.chev {
  color: var(--ink-3);
  transition: transform 0.15s ease;
}

details[open] .chev {
  transform: rotate(180deg);
}

.body {
  padding: 0 14px 12px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink-2);
  border-top: 1px solid var(--line);
  padding-top: 10px;
}

.body :deep(p) {
  margin: 0 0 6px;
}

.body :deep(p:last-child) {
  margin-bottom: 0;
}

.body :deep(code) {
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  font-size: 12px;
  background: #edf4f0;
  color: var(--ink);
  padding: 1px 5px;
  border-radius: 4px;
}
</style>
