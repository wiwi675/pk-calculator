<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    label: string
    sub?: string
    min?: number
    max?: number
  }>(),
  { min: 1, max: 999 },
)

const model = defineModel<number>({ required: true })

function dec() {
  if (model.value > props.min) model.value -= 1
}

function inc() {
  if (model.value < props.max) model.value += 1
}

function onInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value.trim()
  const n = Number.parseInt(raw, 10)
  if (Number.isFinite(n)) {
    model.value = Math.min(props.max, Math.max(props.min, n))
  }
}
</script>

<template>
  <div class="row">
    <span class="left">
      <span class="lbl">{{ label }}</span>
      <span v-if="sub" class="sub">{{ sub }}</span>
    </span>
    <div class="ctrl">
      <button type="button" class="btn" :disabled="model <= min" aria-label="减少" @click="dec">
        −
      </button>
      <input
        :value="model"
        type="text"
        inputmode="numeric"
        class="val num"
        :aria-label="label"
        @change="onInput"
      />
      <button type="button" class="btn" :disabled="model >= max" aria-label="增加" @click="inc">
        +
      </button>
    </div>
  </div>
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
}

.lbl {
  font-size: 14px;
  font-weight: 500;
  color: var(--ink);
}

.sub {
  font-size: 11px;
  color: var(--ink-3);
  margin-top: 1px;
}

.ctrl {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line-strong);
  border-radius: 8px;
  overflow: hidden;
  background: var(--surface);
}

.btn {
  width: 34px;
  height: 32px;
  border: 0;
  background: var(--surface-subtle);
  color: var(--ink);
  font-size: 16px;
  line-height: 1;
}

.btn:disabled {
  color: #cbd5e1;
  cursor: not-allowed;
}

.btn:active:not(:disabled) {
  background: #e2e8f0;
}

.val {
  width: 44px;
  height: 32px;
  border: 0;
  border-left: 1px solid var(--line);
  border-right: 1px solid var(--line);
  text-align: center;
  font-size: 15px;
  font-weight: 600;
  outline: 0;
}
</style>
