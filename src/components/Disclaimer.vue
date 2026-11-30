<script setup lang="ts">
defineProps<{
  text?: string
}>()
</script>

<template>
  <p class="note">
    <slot>{{
      text ??
      '粗估工具，仅供实验准备参考，不能替代方案审核或临床判断。动物体重、损耗和制剂配制都会让实际用量偏离这里的数字。'
    }}</slot>
  </p>
</template>

<style scoped>
.note {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--ink-soft);
}
</style>
