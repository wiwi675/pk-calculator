<script setup lang="ts">
import { computed, ref } from 'vue'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ResultTape from '../components/ResultTape.vue'
import {
  MASS_UNITS,
  MOLAR_UNITS,
  convertConcentration,
  type ConcUnit,
} from '../calc/units'
import { formatNum, parseNum, positive } from '../calc/format'

const mw = ref('500')
const value = ref('10')
const unit = ref<ConcUnit>('µM')

const units: ConcUnit[] = [...MOLAR_UNITS, ...MASS_UNITS]

const result = computed(() => {
  const mwN = parseNum(mw.value)
  const v = parseNum(value.value)
  if (!positive(mwN) || v === null || v < 0) return null
  return convertConcentration(v, unit.value, mwN)
})

const rows = computed(() => {
  if (!result.value) return []
  return [
    ...MOLAR_UNITS.map((u) => ({
      label: u,
      value: formatNum(result.value!.molar[u]),
      primary: u === 'µM',
    })),
    ...MASS_UNITS.map((u) => ({
      label: u,
      value: formatNum(result.value!.mass[u]),
      primary: u === 'ng/mL',
    })),
  ]
})

const copyBlob = computed(() => {
  if (!result.value) return ''
  const lines = rows.value.map((r) => `${r.label}\t${r.value}`)
  return [`MW ${mw.value} g/mol`, `${value.value} ${unit.value}`, ...lines].join('\n')
})
</script>

<template>
  <div>
    <h1 class="title">单位换算</h1>
    <p class="desc">PK/PD 图上常见 ng/mL，化学这边更常看 µM。对着分子量一次转完。</p>

    <NumberField v-model="mw" label="分子量 MW" unit="g/mol" hint="例如 500" />
    <NumberField v-model="value" label="浓度" :unit="unit" hint="输入数值" />

    <p class="hint">当前单位</p>
    <div class="chips">
      <button
        v-for="u in units"
        :key="u"
        type="button"
        class="chip"
        :class="{ on: unit === u }"
        @click="unit = u"
      >
        {{ u }}
      </button>
    </div>

    <ResultTape :rows="rows" :copy-text="copyBlob" />

    <FormulaFold>
      <p><code>ng/mL = µM × MW</code></p>
      <p><code>µM = ng/mL ÷ MW</code></p>
      <p>因为 1 µM = 1 nmol/mL，乘分子量（g/mol）就得到 ng/mL。mg/L 与 µg/mL 数值相同。</p>
    </FormulaFold>
    <Disclaimer />
  </div>
</template>

<style scoped>
.title {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 650;
}
.desc {
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--ink-soft);
}
.hint {
  margin: 12px 0 8px;
  font-size: 13px;
  color: var(--ink-soft);
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.chip {
  border: 1px solid var(--line);
  background: var(--chip);
  border-radius: 999px;
  padding: 6px 10px;
  font-size: 13px;
  min-height: 36px;
}
.chip.on {
  background: var(--copper);
  border-color: var(--copper);
  color: var(--white);
}
</style>
