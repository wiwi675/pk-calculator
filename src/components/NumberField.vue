<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string
    sub?: string
    unit?: string
    unitOptions?: readonly string[]
    unitValue?: string
    hint?: string
  }>(),
  { hint: '输入数值' },
)

const emit = defineEmits<{
  'update:unitValue': [val: string]
}>()

const model = defineModel<string>({ default: '' })

function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  model.value = el.value
}
</script>

<template>
  <label class="row">
    <span class="left">
      <span class="lbl">{{ label }}</span>
      <span v-if="sub" class="sub">{{ sub }}</span>
    </span>
    <span class="right">
      <input
        :value="model"
        type="text"
        inputmode="decimal"
        autocomplete="off"
        spellcheck="false"
        class="input num"
        :placeholder="hint"
        @input="onInput"
      />
      <span v-if="unitOptions?.length" class="unit-toggle" role="group" :aria-label="`${label}单位`">
        <button
          v-for="u in unitOptions"
          :key="u"
          type="button"
          class="u-btn"
          :class="{ on: props.unitValue === u }"
          @click.prevent="emit('update:unitValue', u)"
        >
          {{ u }}
        </button>
      </span>
      <span v-else-if="unit" class="unit">{{ unit }}</span>
    </span>
  </label>
</template>

<style scoped>
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 48px;
  padding: 8px 14px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.row:last-child {
  border-bottom: 0;
}

.left {
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;
}

.lbl {
  font-size: 14px;
  color: var(--ink);
  font-weight: 500;
}

.sub {
  font-size: 11px;
  color: var(--ink-3);
  margin-top: 1px;
}

.right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex: 1 1 auto;
  min-width: 0;
}

.input {
  width: 100%;
  min-width: 56px;
  border: 0;
  outline: 0;
  background: transparent;
  text-align: right;
  font-size: 16px;
  font-weight: 600;
  color: var(--ink);
  padding: 4px 0;
}

.input::placeholder {
  color: #b0b9c6;
  font-weight: 400;
  font-size: 14px;
}

.unit {
  flex: 0 0 auto;
  font-size: 13px;
  color: var(--ink-3);
  min-width: 24px;
  text-align: right;
}

.unit-toggle {
  flex: 0 0 auto;
  display: inline-flex;
  background: #e8efeb;
  padding: 2px;
  border-radius: 7px;
  gap: 2px;
}

.u-btn {
  border: 0;
  background: transparent;
  padding: 3px 7px;
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-2);
  border-radius: 5px;
  line-height: 1.2;
}

.u-btn.on {
  background: var(--surface);
  color: var(--accent);
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}
</style>
