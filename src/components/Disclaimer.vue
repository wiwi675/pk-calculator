<script setup lang="ts">
defineProps<{
  text?: string
}>()
</script>

<template>
  <p class="note">
    <slot>{{
      text ??
      '以上结果用于实验准备阶段快速估算，实际称量、配制及给药请以实验方案和 SOP 为准。'
    }}</slot>
  </p>
</template>

<style scoped>
.note {
  margin: 12px 2px 0;
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--ink-3);
}
</style>
