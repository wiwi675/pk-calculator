<script setup lang="ts">
import { ref } from 'vue'
import { copyText as writeClipboard } from '../lib/copyText'

export type SecondaryStat = {
  label: string
  value: string
  unit?: string
}

const props = defineProps<{
  label: string
  value: string
  unit?: string
  stats?: SecondaryStat[]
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
  <section class="readout" aria-live="polite">
    <div class="head">
      <span class="lbl">{{ label }}</span>
      <button v-if="copyText && value" type="button" class="copy" @click="onCopy">
        {{ copied ? '已复制' : '复制结果' }}
      </button>
    </div>

    <div v-if="value" class="main num">
      <span class="big">{{ value }}</span>
      <span v-if="unit" class="unit">{{ unit }}</span>
    </div>
    <div v-else class="empty">{{ empty ?? '请输入有效参数' }}</div>

    <div v-if="value && stats?.length" class="stats" :style="{ '--cols': Math.min(stats.length, 3) }">
      <div v-for="(item, idx) in stats" :key="idx" class="stat">
        <span class="s-lbl">{{ item.label }}</span>
        <span class="s-val num">
          {{ item.value }}
          <small v-if="item.unit">{{ item.unit }}</small>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.readout {
  background: var(--readout);
  color: #ffffff;
  border-radius: var(--radius);
  padding: 14px 16px;
  margin-bottom: 12px;
}

.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.lbl {
  font-size: 12px;
  color: var(--readout-muted);
}

.copy {
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.08);
  color: #e4f5ee;
  font-size: 12px;
  padding: 3px 9px;
  border-radius: 6px;
}

.copy:active {
  background: rgba(255, 255, 255, 0.16);
}

.main {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 6px;
  flex-wrap: wrap;
}

.big {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.unit {
  font-size: 14px;
  font-weight: 500;
  color: var(--readout-unit);
}

.empty {
  margin-top: 8px;
  font-size: 14px;
  color: var(--readout-muted);
}

.stats {
  display: grid;
  grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr));
  gap: 10px 8px;
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px solid var(--readout-line);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.s-lbl {
  font-size: 11px;
  color: var(--readout-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.s-val {
  font-size: 14px;
  font-weight: 600;
  color: #f8fafc;
}

.s-val small {
  margin-left: 2px;
  font-size: 11px;
  font-weight: 400;
  color: var(--readout-muted);
}
</style>
