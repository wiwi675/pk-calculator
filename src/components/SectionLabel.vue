<script setup lang="ts">
defineProps<{
  text: string
}>()
</script>

<template>
  <h2 class="h">{{ text }}</h2>
</template>

<style scoped>
.h {
  margin: 16px 0 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
}
</style>
