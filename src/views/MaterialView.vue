<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Stepper } from 'vant'
import 'vant/es/stepper/style'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ResultTape from '../components/ResultTape.vue'
import SpeciesChips from '../components/SpeciesChips.vue'
import { DOSE_FREQ, estimateMaterial } from '../calc/material'
import { formatNum, parseNum, positive } from '../calc/format'
import { SPECIES, type SpeciesId } from '../data/species'

const speciesId = ref<SpeciesId>('mouse')
const dose = ref('10')
const bw = ref('0.025')
const days = ref('7')
const groups = ref(3)
const perGroup = ref(6)
const freqId = ref<(typeof DOSE_FREQ)[number]['id']>('qd')
const reservePct = ref('20')

watch(speciesId, (id) => {
  const s = SPECIES.find((x) => x.id === id)
  if (s) bw.value = String(s.weightKg)
})

const freq = computed(() => DOSE_FREQ.find((f) => f.id === freqId.value) ?? DOSE_FREQ[0])

const result = computed(() => {
  const doseN = parseNum(dose.value)
  const bwN = parseNum(bw.value)
  const daysN = parseNum(days.value)
  const reserveN = parseNum(reservePct.value)
  if (!positive(bwN) || doseN === null || daysN === null || reserveN === null) return null
  if (doseN < 0 || daysN <= 0 || reserveN < 0) return null
  return estimateMaterial({
    doseMgPerKg: doseN,
    bodyWeightKg: bwN,
    groups: groups.value,
    animalsPerGroup: perGroup.value,
    days: daysN,
    dosesPerDay: freq.value.perDay,
    reserveFraction: reserveN / 100,
  })
})

const rows = computed(() => {
  if (!result.value) return []
  return [
    { label: '建议准备', value: formatNum(result.value.totalMg), unit: 'mg', primary: true },
    { label: '合', value: formatNum(result.value.totalG), unit: 'g' },
    { label: '不含预留', value: formatNum(result.value.baseMg), unit: 'mg' },
    { label: '动物总数', value: String(result.value.animals), unit: '只' },
    { label: '给药次数', value: formatNum(result.value.doses, 3), unit: '次/只' },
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
    <h1 class="title">动物用药量</h1>
    <p class="desc">估这批动物实验大概要准备多少化合物。按最大剂量和预留量算，宁多勿少。</p>

    <p class="hint">种属（点选会带入体重）</p>
    <SpeciesChips v-model="speciesId" :options="SPECIES" />

    <NumberField v-model="dose" label="剂量" unit="mg/kg" hint="例如 10" />
    <NumberField v-model="bw" label="体重" unit="kg" :hint="weightHint" />
    <NumberField v-model="days" label="实验天数" unit="天" hint="例如 7" />

    <div class="step-row">
      <span>组数</span>
      <Stepper v-model="groups" integer :min="1" :max="50" />
    </div>
    <div class="step-row">
      <span>每组动物</span>
      <Stepper v-model="perGroup" integer :min="1" :max="200" />
    </div>
    <p class="tiny">PK 常见每组 3 只；移植瘤药效常见每组 8–10 只。</p>

    <p class="hint">给药频次</p>
    <div class="chips">
      <button
        v-for="f in DOSE_FREQ"
        :key="f.id"
        type="button"
        class="chip"
        :class="{ on: freqId === f.id }"
        @click="freqId = f.id"
      >
        {{ f.label }}
      </button>
    </div>

    <NumberField v-model="reservePct" label="预留" unit="%" hint="默认 20" />

    <ResultTape :rows="rows" :copy-text="copyBlob" />

    <FormulaFold>
      <p>
        <code>总量 = 剂量 × 体重 × 组数 × 每组只数 × 天数 × 每日次数 × (1 + 预留)</code>
      </p>
      <p>QW 按每周一次计，每日次数 = 1/7。实际称量请和实验负责人核对，体重增长和配制损耗都会放大用量。</p>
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
.hint,
.tiny {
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
.tiny {
  margin: 4px 0 0;
  font-size: 12px;
}
.step-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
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
