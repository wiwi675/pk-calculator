<script setup lang="ts">
import { ref } from 'vue'
import { copyText as writeClipboard } from '../lib/copyText'

type Row = {
  label: string
  value: string
  unit?: string
  primary?: boolean
}

const props = defineProps<{
  rows: Row[]
  copyText?: string
  empty?: string
}>()

const copied = ref(false)

async function onCopy() {
  if (!props.copyText) return
  const ok = await writeClipboard(props.copyText)
  if (!ok) return
  copied.value = true
  window.setTimeout(() => {
    copied.value = false
  }, 1500)
}
</script>

<template>
  <section class="tape" aria-live="polite">
    <div v-if="!rows.length" class="empty">{{ empty ?? '填入数字后即时出结果' }}</div>
    <template v-else>
      <div v-for="(row, i) in rows" :key="i" class="row" :class="{ primary: row.primary }">
        <span class="label">{{ row.label }}</span>
        <span class="val num">
          {{ row.value }}
          <small v-if="row.unit">{{ row.unit }}</small>
        </span>
      </div>
      <button v-if="copyText" type="button" class="copy" @click="onCopy">
        {{ copied ? '已复制' : '复制结果' }}
      </button>
    </template>
  </section>
</template>

<style scoped>
.tape {
  background: var(--tape);
  padding: 14px 14px 12px;
  margin: 12px 0 16px;
  border-left: 4px solid var(--copper);
}

.empty {
  color: var(--ink-soft);
  font-size: 14px;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
  padding: 4px 0;
}

.row.primary .val {
  font-size: 26px;
  font-weight: 650;
  color: var(--copper);
  line-height: 1.15;
}

.label {
  font-size: 13px;
  color: var(--ink-soft);
  flex: 0 0 auto;
}

.val {
  text-align: right;
  font-size: 16px;
  font-weight: 600;
}

.val small {
  margin-left: 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-soft);
}

.copy {
  margin-top: 8px;
  border: 0;
  background: transparent;
  color: var(--copper);
  font-size: 13px;
  padding: 4px 0;
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
