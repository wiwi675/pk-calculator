<script setup lang="ts">
import { Field } from 'vant'
import 'vant/es/field/style'

withDefaults(
  defineProps<{
    label: string
    unit?: string
    hint?: string
  }>(),
  { hint: '输入' },
)

const model = defineModel<string>({ default: '' })
</script>

<template>
  <Field
    v-model="model"
    type="number"
    input-align="right"
    :label="label"
    :placeholder="hint"
  >
    <template v-if="unit" #button>
      <span class="unit">{{ unit }}</span>
    </template>
  </Field>
</template>

<style scoped>
.unit {
  font-size: 13px;
  color: var(--ink-soft);
  white-space: nowrap;
}
</style>
