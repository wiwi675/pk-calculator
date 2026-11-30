<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ReadoutCard from '../components/ReadoutCard.vue'
import SpeciesChips from '../components/SpeciesChips.vue'
import { formatNum, parseNum, positive } from '../calc/format'
import {
  animalDoseFromHumanKm,
  animalDoseFromHumanWeight,
  hedFromKm,
  hedFromWeight,
  mrsdFromHed,
  totalDoseMg,
  type HedDirection,
  type HedMethod,
} from '../calc/hed'
import {
  ANIMAL_SPECIES,
  HUMAN_KM,
  convertWeight,
  weightToKg,
  type SpeciesId,
  type WeightUnit,
} from '../data/species'
import { clearState, loadState, saveState } from '../lib/storage'

const STORAGE_KEY = 'pk_calc_hed_v1'
const DEFAULTS = {
  direction: 'animalToHuman' as HedDirection,
  method: 'km' as HedMethod,
  speciesId: 'mouse' as SpeciesId,
  dose: '10',
  animalWeight: '25',
  animalUnit: 'g' as WeightUnit,
  humanKg: '70',
  safetyFactor: '10',
}

const init = loadState(STORAGE_KEY, DEFAULTS)
const direction = ref<HedDirection>(init.direction)
const method = ref<HedMethod>(init.method)
const speciesId = ref<SpeciesId>(init.speciesId)
const dose = ref(init.dose)
const animalWeight = ref(init.animalWeight)
const animalUnit = ref<WeightUnit>(init.animalUnit)
const humanKg = ref(init.humanKg)
const safetyFactor = ref(init.safetyFactor)

watch([direction, method, speciesId, dose, animalWeight, animalUnit, humanKg, safetyFactor], () => {
  saveState(STORAGE_KEY, {
    direction: direction.value,
    method: method.value,
    speciesId: speciesId.value,
    dose: dose.value,
    animalWeight: animalWeight.value,
    animalUnit: animalUnit.value,
    humanKg: humanKg.value,
    safetyFactor: safetyFactor.value,
  })
})

const registerReset = inject<((fn: (() => void) | null) => void) | undefined>('registerReset')
onMounted(() => {
  registerReset?.(() => {
    direction.value = DEFAULTS.direction
    method.value = DEFAULTS.method
    speciesId.value = DEFAULTS.speciesId
    dose.value = DEFAULTS.dose
    animalWeight.value = DEFAULTS.animalWeight
    animalUnit.value = DEFAULTS.animalUnit
    humanKg.value = DEFAULTS.humanKg
    safetyFactor.value = DEFAULTS.safetyFactor
    clearState(STORAGE_KEY)
  })
})

const species = computed(
  () => ANIMAL_SPECIES.find((s) => s.id === speciesId.value) ?? ANIMAL_SPECIES[0],
)

function onSpeciesSelect(id: SpeciesId) {
  speciesId.value = id
  const s = ANIMAL_SPECIES.find((x) => x.id === id)
  if (s) {
    animalWeight.value = String(s.defaultWeight)
    animalUnit.value = s.defaultWeightUnit
  }
}

function onAnimalUnitChange(next: string) {
  const target = next as WeightUnit
  if (target === animalUnit.value) return
  const n = parseNum(animalWeight.value)
  if (n !== null) {
    animalWeight.value = formatNum(convertWeight(n, animalUnit.value, target), 5)
  }
  animalUnit.value = target
}

const animalKg = computed(() => {
  const n = parseNum(animalWeight.value)
  return positive(n) ? weightToKg(n, animalUnit.value) : null
})

const computedDose = computed(() => {
  const doseN = parseNum(dose.value)
  if (doseN === null || doseN < 0) return null
  if (direction.value === 'animalToHuman') {
    if (method.value === 'km') return hedFromKm(doseN, species.value.km)
    const h = parseNum(humanKg.value)
    if (animalKg.value === null || !positive(h)) return null
    return hedFromWeight(doseN, animalKg.value, h)
  }
  if (method.value === 'km') return animalDoseFromHumanKm(doseN, species.value.km)
  const h = parseNum(humanKg.value)
  if (animalKg.value === null || !positive(h)) return null
  return animalDoseFromHumanWeight(doseN, animalKg.value, h)
})

const readout = computed(() => {
  if (computedDose.value === null) {
    return {
      label: direction.value === 'animalToHuman' ? '人等效剂量 HED' : `${species.value.name}等效剂量`,
      value: '',
      unit: '',
      stats: [],
    }
  }

  if (direction.value === 'animalToHuman') {
    const h = parseNum(humanKg.value)
    const sf = parseNum(safetyFactor.value)
    const total = positive(h) ? totalDoseMg(computedDose.value, h) : null
    const mrsd = positive(sf) ? mrsdFromHed(computedDose.value, sf) : null
    const stats = []
    if (total !== null) {
      stats.push({ label: `${humanKg.value} kg 人总量`, value: formatNum(total), unit: 'mg' })
    }
    if (mrsd !== null && sf !== 1) {
      stats.push({ label: `MRSD (÷${safetyFactor.value})`, value: formatNum(mrsd), unit: 'mg/kg' })
    }
    if (method.value === 'km') {
      stats.push({ label: 'FDA 除数', value: String(species.value.hedDivisor) })
    }
    return {
      label: '人等效剂量 HED',
      value: formatNum(computedDose.value),
      unit: 'mg/kg',
      stats,
    }
  }

  const perAnimal = animalKg.value !== null ? totalDoseMg(computedDose.value, animalKg.value) : null
  const ratio = HUMAN_KM / species.value.km
  return {
    label: `${species.value.name}等效剂量`,
    value: formatNum(computedDose.value),
    unit: 'mg/kg',
    stats: [
      ...(perAnimal !== null
        ? [{ label: `单只 (${animalWeight.value}${animalUnit.value})`, value: formatNum(perAnimal), unit: 'mg' }]
        : []),
      method.value === 'km'
        ? { label: '换算倍数', value: `×${formatNum(ratio, 3)}` }
        : { label: '指数模型', value: 'W^0.33' },
    ],
  }
})

const copyBlob = computed(() => {
  if (computedDose.value === null) return ''
  const lines = [
    `${readout.value.label}: ${readout.value.value} ${readout.value.unit}`,
    ...readout.value.stats.map((s) => `${s.label}: ${s.value}${s.unit ? ` ${s.unit}` : ''}`),
  ]
  return lines.join('\n')
})
</script>

<template>
  <div>
    <div class="seg" role="tablist" aria-label="换算方向">
      <button
        type="button"
        :class="{ on: direction === 'animalToHuman' }"
        @click="direction = 'animalToHuman'"
      >
        动物 → 人 (HED)
      </button>
      <button
        type="button"
        :class="{ on: direction === 'humanToAnimal' }"
        @click="direction = 'humanToAnimal'"
      >
        人 → 动物 (反算)
      </button>
    </div>

    <ReadoutCard
      :label="readout.label"
      :value="readout.value"
      :unit="readout.unit"
      :stats="readout.stats"
      :copy-text="copyBlob"
      empty="请输入有效剂量与体重"
    />

    <div class="group-label">
      <span>动物种属</span>
      <span>Km = {{ species.km }} · 除数 {{ species.hedDivisor }}</span>
    </div>
    <SpeciesChips
      :model-value="speciesId"
      :options="ANIMAL_SPECIES"
      @update:model-value="onSpeciesSelect"
    />

    <div class="group-label">
      <span>换算方法</span>
    </div>
    <div class="seg method">
      <button type="button" :class="{ on: method === 'km' }" @click="method = 'km'">
        FDA 标准 Km 表
      </button>
      <button type="button" :class="{ on: method === 'allometric' }" @click="method = 'allometric'">
        按体重 W^0.33
      </button>
    </div>

    <section class="card">
      <NumberField
        v-model="dose"
        :label="direction === 'animalToHuman' ? '动物剂量' : '人临床剂量'"
        unit="mg/kg"
        hint="如 10"
      />
      <NumberField
        v-if="method === 'allometric' || direction === 'humanToAnimal'"
        v-model="animalWeight"
        label="动物体重"
        :unit-options="['g', 'kg']"
        :unit-value="animalUnit"
        :hint="species.weightHint"
        @update:unit-value="onAnimalUnitChange"
      />
      <NumberField
        v-if="method === 'allometric' || direction === 'animalToHuman'"
        v-model="humanKg"
        label="参考人体重"
        unit="kg"
        hint="默认 70"
      />
      <NumberField
        v-if="direction === 'animalToHuman'"
        v-model="safetyFactor"
        label="安全系数 SF"
        sub="用于估算 MRSD，FDA 默认 10"
        unit="倍"
        hint="默认 10"
      />
    </section>

    <FormulaFold>
      <template v-if="method === 'km'">
        <p><code>HED (mg/kg) = 动物剂量 × (动物 Km / {{ HUMAN_KM }})</code></p>
        <p><code>动物剂量 = 人剂量 × ({{ HUMAN_KM }} / 动物 Km)</code></p>
        <p>依据 FDA 2005 指导原则表 1（成人参考 Km = 37，对应 60 kg）。总毫克数按你输入的参考人体重计算。</p>
      </template>
      <template v-else>
        <p><code>HED = 动物剂量 × (动物体重 / 人体重)<sup>0.33</sup></code></p>
        <p>适用于表 1 未收录的种属，或动物体重明显偏离标准工作区间的情况。</p>
      </template>
      <p>安全系数仅做探索性 MRSD 参考（<code>MRSD = HED ÷ SF</code>）。</p>
    </FormulaFold>
    <Disclaimer
      text="体表面积换算未计入种属间代谢清除率、蛋白结合和生物利用度差异，仅供早期探索估算，不可直接用于临床起始剂量决策。"
    />
  </div>
</template>

<style scoped>
.method {
  margin-bottom: 10px;
}
</style>
