<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Stepper } from 'vant'
import 'vant/es/stepper/style'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ResultTape from '../components/ResultTape.vue'
import SpeciesChips from '../components/SpeciesChips.vue'
import { doseVolume, percentToMgPerMl } from '../calc/doseVolume'
import { formatNum, parseNum, positive } from '../calc/format'
import { SPECIES, type SpeciesId } from '../data/species'

type ConcKind = 'mgml' | 'percent'

const speciesId = ref<SpeciesId>('mouse')
const dose = ref('10')
const bw = ref('0.025')
const conc = ref('2')
const concKind = ref<ConcKind>('mgml')
const count = ref(6)
const limit = ref('10')

watch(speciesId, (id) => {
  const s = SPECIES.find((x) => x.id === id)
  if (s) bw.value = String(s.weightKg)
})

const concMgPerMl = computed(() => {
  const n = parseNum(conc.value)
  if (!positive(n)) return null
  return concKind.value === 'percent' ? percentToMgPerMl(n) : n
})

const result = computed(() => {
  const doseN = parseNum(dose.value)
  const bwN = parseNum(bw.value)
  const lim = parseNum(limit.value)
  if (doseN === null || !positive(bwN) || concMgPerMl.value === null) return null
  if (doseN < 0) return null
  return doseVolume({
    doseMgPerKg: doseN,
    bodyWeightKg: bwN,
    concMgPerMl: concMgPerMl.value,
    animalCount: count.value,
    typicalLimitMlPerKg: lim && lim > 0 ? lim : 10,
  })
})

const rows = computed(() => {
  if (!result.value) return []
  return [
    { label: '单只单次', value: formatNum(result.value.singleMl), unit: 'mL', primary: true },
    { label: `${count.value} 只合计`, value: formatNum(result.value.totalMl), unit: 'mL' },
    { label: '体积负荷', value: formatNum(result.value.mlPerKg), unit: 'mL/kg' },
    { label: '单只药量', value: formatNum(result.value.massMg), unit: 'mg' },
  ]
})

const copyBlob = computed(() => {
  if (!result.value) return ''
  return rows.value.map((r) => `${r.label} ${r.value} ${r.unit ?? ''}`).join('\n')
})

const weightHint = computed(() => SPECIES.find((s) => s.id === speciesId.value)?.weightHint ?? '')
</script>

<template>
  <div>
    <h1 class="title">给药体积</h1>
    <p class="desc">已知剂量和制剂浓度时，算出单只该打多少毫升。</p>

    <p class="hint">种属</p>
    <SpeciesChips v-model="speciesId" :options="SPECIES" />

    <NumberField v-model="dose" label="剂量" unit="mg/kg" hint="例如 10" />
    <NumberField v-model="bw" label="体重" unit="kg" :hint="weightHint" />

    <p class="hint">浓度单位</p>
    <div class="seg">
      <button type="button" :class="{ on: concKind === 'mgml' }" @click="concKind = 'mgml'">
        mg/mL
      </button>
      <button type="button" :class="{ on: concKind === 'percent' }" @click="concKind = 'percent'">
        % w/v
      </button>
    </div>
    <NumberField
      v-model="conc"
      label="制剂浓度"
      :unit="concKind === 'mgml' ? 'mg/mL' : '%'"
      hint="例如 2"
    />

    <div class="step-row">
      <span>动物只数</span>
      <Stepper v-model="count" integer :min="1" :max="500" />
    </div>
    <NumberField v-model="limit" label="体积上限" unit="mL/kg" hint="默认 10" />

    <ResultTape :rows="rows" :copy-text="copyBlob" />
    <p v-if="result?.warnings.length" class="warn">{{ result.warnings[0] }}</p>

    <FormulaFold>
      <p><code>体积 (mL) = 剂量 (mg/kg) × 体重 (kg) ÷ 浓度 (mg/mL)</code></p>
      <p>1% w/v = 10 mg/mL。小鼠静脉注射体积通常远小于 10 mL/kg；超过你设的上限会给出提示，不是硬性禁令。</p>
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
.desc,
.hint {
  color: var(--ink-soft);
}
.desc {
  margin: 0 0 12px;
  font-size: 14px;
}
.hint {
  margin: 14px 0 8px;
  font-size: 13px;
}
.seg {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid var(--copper);
  margin-bottom: 4px;
}
.seg button {
  border: 0;
  background: transparent;
  padding: 10px 8px;
  font-size: 14px;
  color: var(--copper);
}
.seg button.on {
  background: var(--copper);
  color: var(--white);
}
.step-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
}
.warn {
  margin: -8px 0 16px;
  padding: 10px 12px;
  background: var(--warn-bg);
  color: var(--warn);
  font-size: 13px;
  line-height: 1.5;
}
</style>
