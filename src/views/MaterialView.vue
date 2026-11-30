<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ReadoutCard from '../components/ReadoutCard.vue'
import SpeciesChips from '../components/SpeciesChips.vue'
import StepperRow from '../components/StepperRow.vue'
import { DOSE_FREQ, estimateMaterial, type DoseFreqId } from '../calc/material'
import { formatNum, parseNum, positive } from '../calc/format'
import {
  SPECIES,
  convertWeight,
  weightToKg,
  type SpeciesId,
  type WeightUnit,
} from '../data/species'
import { clearState, loadState, saveState } from '../lib/storage'

const STORAGE_KEY = 'pk_calc_material_v1'
const DEFAULTS = {
  speciesId: 'mouse' as SpeciesId,
  dose: '10',
  bw: '25',
  bwUnit: 'g' as WeightUnit,
  days: '7',
  groups: 3,
  perGroup: 6,
  freqId: 'qd' as DoseFreqId,
  reservePct: '20',
  freeBasePct: '100',
}

const init = loadState(STORAGE_KEY, DEFAULTS)
const speciesId = ref<SpeciesId>(init.speciesId)
const dose = ref(init.dose)
const bw = ref(init.bw)
const bwUnit = ref<WeightUnit>(init.bwUnit)
const days = ref(init.days)
const groups = ref(init.groups)
const perGroup = ref(init.perGroup)
const freqId = ref<DoseFreqId>(init.freqId)
const reservePct = ref(init.reservePct)
const freeBasePct = ref(init.freeBasePct)

watch([speciesId, dose, bw, bwUnit, days, groups, perGroup, freqId, reservePct, freeBasePct], () => {
  saveState(STORAGE_KEY, {
    speciesId: speciesId.value,
    dose: dose.value,
    bw: bw.value,
    bwUnit: bwUnit.value,
    days: days.value,
    groups: groups.value,
    perGroup: perGroup.value,
    freqId: freqId.value,
    reservePct: reservePct.value,
    freeBasePct: freeBasePct.value,
  })
})

const registerReset = inject<((fn: (() => void) | null) => void) | undefined>('registerReset')
onMounted(() => {
  registerReset?.(() => {
    speciesId.value = DEFAULTS.speciesId
    dose.value = DEFAULTS.dose
    bw.value = DEFAULTS.bw
    bwUnit.value = DEFAULTS.bwUnit
    days.value = DEFAULTS.days
    groups.value = DEFAULTS.groups
    perGroup.value = DEFAULTS.perGroup
    freqId.value = DEFAULTS.freqId
    reservePct.value = DEFAULTS.reservePct
    freeBasePct.value = DEFAULTS.freeBasePct
    clearState(STORAGE_KEY)
  })
})

function onSpeciesSelect(id: SpeciesId) {
  speciesId.value = id
  const s = SPECIES.find((x) => x.id === id)
  if (s) {
    bw.value = String(s.defaultWeight)
    bwUnit.value = s.defaultWeightUnit
  }
}

function onBwUnitChange(next: string) {
  const target = next as WeightUnit
  if (target === bwUnit.value) return
  const n = parseNum(bw.value)
  if (n !== null) {
    bw.value = formatNum(convertWeight(n, bwUnit.value, target), 5)
  }
  bwUnit.value = target
}

const freq = computed(() => DOSE_FREQ.find((f) => f.id === freqId.value) ?? DOSE_FREQ[1])
const isSingle = computed(() => freqId.value === 'single')

const result = computed(() => {
  const doseN = parseNum(dose.value)
  const bwN = parseNum(bw.value)
  const daysN = parseNum(days.value)
  const reserveN = parseNum(reservePct.value)
  const freeBaseN = parseNum(freeBasePct.value)
  if (!positive(bwN) || doseN === null || reserveN === null || freeBaseN === null) return null
  if (!isSingle.value && (daysN === null || daysN <= 0)) return null
  if (doseN < 0 || reserveN < 0 || freeBaseN <= 0 || freeBaseN > 100) return null

  return estimateMaterial({
    doseMgPerKg: doseN,
    bodyWeightKg: weightToKg(bwN, bwUnit.value),
    groups: groups.value,
    animalsPerGroup: perGroup.value,
    days: isSingle.value ? 1 : daysN!,
    dosesPerDay: freq.value.perDay ?? 1,
    totalDosesOverride: isSingle.value ? 1 : undefined,
    reserveFraction: reserveN / 100,
    freeBaseFraction: freeBaseN / 100,
  })
})

const hasSaltCorrection = computed(() => {
  const n = parseNum(freeBasePct.value)
  return n !== null && n < 100
})

const readout = computed(() => {
  if (!result.value) return { label: '建议称量总量', value: '', unit: '', stats: [] }
  const useGram = result.value.weighMg >= 1000
  return {
    label: hasSaltCorrection.value ? '建议称量（含预留及盐型校正）' : '建议准备（含预留）',
    value: formatNum(useGram ? result.value.weighG : result.value.weighMg),
    unit: useGram ? 'g' : 'mg',
    stats: [
      useGram
        ? { label: '合毫克', value: formatNum(result.value.weighMg), unit: 'mg' }
        : { label: '合克', value: formatNum(result.value.weighG), unit: 'g' },
      { label: '理论净量', value: formatNum(result.value.baseMg), unit: 'mg' },
      {
        label: '总给药人次',
        value: `${result.value.animals}×${formatNum(result.value.doses, 3)}`,
      },
    ],
  }
})

const copyBlob = computed(() => {
  if (!result.value) return ''
  const sp = SPECIES.find((s) => s.id === speciesId.value)?.name ?? ''
  return [
    `动物实验用药量估算（${sp} ${bw.value}${bwUnit.value}）`,
    `剂量: ${dose.value} mg/kg | ${groups.value} 组 × ${perGroup.value} 只 | ${freq.value.label}${isSingle.value ? '' : ` × ${days.value} 天`}`,
    `理论净量: ${formatNum(result.value.baseMg)} mg`,
    `含 ${reservePct.value}% 预留: ${formatNum(result.value.totalMg)} mg`,
    hasSaltCorrection.value
      ? `盐型校正 (${freeBasePct.value}%): ${formatNum(result.value.weighMg)} mg (${formatNum(result.value.weighG)} g)`
      : `合计: ${formatNum(result.value.totalG)} g`,
  ].join('\n')
})

const weightHint = computed(() => SPECIES.find((s) => s.id === speciesId.value)?.weightHint ?? '')
</script>

<template>
  <div>
    <ReadoutCard
      :label="readout.label"
      :value="readout.value"
      :unit="readout.unit"
      :stats="readout.stats"
      :copy-text="copyBlob"
      empty="请补全剂量、体重和天数"
    />

    <div class="group-label">
      <span>实验种属</span>
      <span>默认体重 {{ weightHint }}</span>
    </div>
    <SpeciesChips :model-value="speciesId" :options="SPECIES" @update:model-value="onSpeciesSelect" />

    <div class="group-label">
      <span>给药方案</span>
    </div>
    <section class="card">
      <NumberField v-model="dose" label="给药剂量" unit="mg/kg" hint="如 10" />
      <NumberField
        v-model="bw"
        label="平均体重"
        :unit-options="['g', 'kg']"
        :unit-value="bwUnit"
        :hint="weightHint"
        @update:unit-value="onBwUnitChange"
      />
      <NumberField v-if="!isSingle" v-model="days" label="实验周期" unit="天" hint="如 7" />
      <StepperRow v-model="groups" label="给药组数" :min="1" :max="50" />
      <StepperRow
        v-model="perGroup"
        label="每组动物数"
        sub="PK 常为 3 只，药效常为 6–10 只"
        :min="1"
        :max="200"
      />
    </section>

    <div class="group-label">
      <span>给药频次</span>
    </div>
    <div class="freq-grid">
      <button
        v-for="f in DOSE_FREQ"
        :key="f.id"
        type="button"
        class="freq-btn"
        :class="{ on: freqId === f.id }"
        @click="freqId = f.id"
      >
        <strong>{{ f.label }}</strong>
        <span>{{ f.desc }}</span>
      </button>
    </div>

    <div class="group-label">
      <span>余量与盐型校正</span>
    </div>
    <section class="card">
      <NumberField
        v-model="reservePct"
        label="配制预留"
        sub="覆盖体重增长与移液损耗"
        unit="%"
        hint="默认 20"
      />
      <NumberField
        v-model="freeBasePct"
        label="游离碱占比"
        sub="纯游离碱填 100，盐型填折算比"
        unit="%"
        hint="1–100"
      />
    </section>

    <FormulaFold>
      <p>
        <code>理论量 = 剂量 × 体重(kg) × 组数 × 每组只数 × 总给药次数</code>
      </p>
      <p>
        <code>建议称量 = 理论量 × (1 + 预留%) ÷ 游离碱占比%</code>
      </p>
      <p>
        其中 Q2D 按 0.5 次/天、QW 按 1/7 次/天计算。多剂量组实验建议按各组分别累加或以最高剂量组保守估算。
      </p>
    </FormulaFold>
    <Disclaimer />
  </div>
</template>

<style scoped>
.freq-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
}

.freq-btn {
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 9px;
  padding: 8px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.freq-btn strong {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink);
}

.freq-btn span {
  font-size: 11px;
  color: var(--ink-3);
}

.freq-btn.on {
  background: var(--accent-soft);
  border-color: var(--accent);
}

.freq-btn.on strong,
.freq-btn.on span {
  color: var(--accent);
}
</style>
