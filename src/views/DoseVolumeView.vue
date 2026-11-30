<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ReadoutCard from '../components/ReadoutCard.vue'
import SpeciesChips from '../components/SpeciesChips.vue'
import StepperRow from '../components/StepperRow.vue'
import {
  ROUTE_PRESETS,
  doseVolume,
  percentToMgPerMl,
  requiredConcentration,
} from '../calc/doseVolume'
import { formatNum, parseNum, positive } from '../calc/format'
import {
  SPECIES,
  convertWeight,
  weightToKg,
  type SpeciesId,
  type WeightUnit,
} from '../data/species'
import { clearState, loadState, saveState } from '../lib/storage'

type Mode = 'volume' | 'conc'
type ConcKind = 'mg/mL' | '%'

const STORAGE_KEY = 'pk_calc_dose_v1'
const DEFAULTS = {
  mode: 'volume' as Mode,
  speciesId: 'mouse' as SpeciesId,
  dose: '10',
  bw: '25',
  bwUnit: 'g' as WeightUnit,
  conc: '2',
  concKind: 'mg/mL' as ConcKind,
  count: 6,
  limit: '10',
  routeId: 'po' as string | null,
  targetMlPerKg: '10',
  reservePct: '20',
}

const init = loadState(STORAGE_KEY, DEFAULTS)
const mode = ref<Mode>(init.mode)
const speciesId = ref<SpeciesId>(init.speciesId)
const dose = ref(init.dose)
const bw = ref(init.bw)
const bwUnit = ref<WeightUnit>(init.bwUnit)
const conc = ref(init.conc)
const concKind = ref<ConcKind>(init.concKind)
const count = ref(init.count)
const limit = ref(init.limit)
const routeId = ref<string | null>(init.routeId)
const targetMlPerKg = ref(init.targetMlPerKg)
const reservePct = ref(init.reservePct)

watch(
  [mode, speciesId, dose, bw, bwUnit, conc, concKind, count, limit, routeId, targetMlPerKg, reservePct],
  () => {
    saveState(STORAGE_KEY, {
      mode: mode.value,
      speciesId: speciesId.value,
      dose: dose.value,
      bw: bw.value,
      bwUnit: bwUnit.value,
      conc: conc.value,
      concKind: concKind.value,
      count: count.value,
      limit: limit.value,
      routeId: routeId.value,
      targetMlPerKg: targetMlPerKg.value,
      reservePct: reservePct.value,
    })
  },
)

const registerReset = inject<((fn: (() => void) | null) => void) | undefined>('registerReset')
onMounted(() => {
  registerReset?.(() => {
    mode.value = DEFAULTS.mode
    speciesId.value = DEFAULTS.speciesId
    dose.value = DEFAULTS.dose
    bw.value = DEFAULTS.bw
    bwUnit.value = DEFAULTS.bwUnit
    conc.value = DEFAULTS.conc
    concKind.value = DEFAULTS.concKind
    count.value = DEFAULTS.count
    limit.value = DEFAULTS.limit
    routeId.value = DEFAULTS.routeId
    targetMlPerKg.value = DEFAULTS.targetMlPerKg
    reservePct.value = DEFAULTS.reservePct
    clearState(STORAGE_KEY)
  })
})

function onSelectRoute(id: string, val: number) {
  routeId.value = id
  limit.value = String(val)
}

function onLimitInput(val: string) {
  limit.value = val
  const matched = ROUTE_PRESETS.find((r) => r.id === routeId.value)
  if (!matched || String(matched.limitMlPerKg) !== val) {
    routeId.value = null
  }
}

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

function onConcUnitChange(next: string) {
  concKind.value = next as ConcKind
}

const concMgPerMl = computed(() => {
  const n = parseNum(conc.value)
  if (!positive(n)) return null
  return concKind.value === '%' ? percentToMgPerMl(n) : n
})

const volResult = computed(() => {
  const doseN = parseNum(dose.value)
  const bwN = parseNum(bw.value)
  const lim = parseNum(limit.value)
  if (doseN === null || !positive(bwN) || concMgPerMl.value === null) return null
  if (doseN < 0) return null
  return doseVolume({
    doseMgPerKg: doseN,
    bodyWeightKg: weightToKg(bwN, bwUnit.value),
    concMgPerMl: concMgPerMl.value,
    animalCount: count.value,
    typicalLimitMlPerKg: lim && lim > 0 ? lim : 10,
  })
})

const prepResult = computed(() => {
  const doseN = parseNum(dose.value)
  const bwN = parseNum(bw.value)
  const targetN = parseNum(targetMlPerKg.value)
  const resN = parseNum(reservePct.value)
  if (doseN === null || !positive(bwN) || !positive(targetN) || resN === null) return null
  if (doseN < 0 || resN < 0) return null
  return requiredConcentration({
    doseMgPerKg: doseN,
    targetMlPerKg: targetN,
    bodyWeightKg: weightToKg(bwN, bwUnit.value),
    animalCount: count.value,
    reserveFraction: resN / 100,
  })
})

const readout = computed(() => {
  if (mode.value === 'volume') {
    if (!volResult.value) return { label: '单只单次给药体积', value: '', unit: '', stats: [] }
    return {
      label: '单只单次给药体积',
      value: formatNum(volResult.value.singleMl),
      unit: 'mL',
      stats: [
        { label: '合微升', value: formatNum(volResult.value.singleUl), unit: 'µL' },
        { label: `${count.value} 只合计`, value: formatNum(volResult.value.totalMl), unit: 'mL' },
        { label: '体积负荷', value: formatNum(volResult.value.mlPerKg), unit: 'mL/kg' },
      ],
    }
  }

  if (!prepResult.value) return { label: '需配制制剂浓度', value: '', unit: '', stats: [] }
  return {
    label: '需配制制剂浓度',
    value: formatNum(prepResult.value.concMgPerMl),
    unit: 'mg/mL',
    stats: [
      { label: '称药量 (含预留)', value: formatNum(prepResult.value.weighMg), unit: 'mg' },
      { label: '配制总液', value: formatNum(prepResult.value.totalMl), unit: 'mL' },
      { label: '单只体积', value: formatNum(prepResult.value.singleMl), unit: 'mL' },
    ],
  }
})

const copyBlob = computed(() => {
  if (mode.value === 'volume' && volResult.value) {
    return [
      `单只单次: ${formatNum(volResult.value.singleMl)} mL (${formatNum(volResult.value.singleUl)} µL)`,
      `${count.value} 只合计: ${formatNum(volResult.value.totalMl)} mL`,
      `体积负荷: ${formatNum(volResult.value.mlPerKg)} mL/kg | 单只药量: ${formatNum(volResult.value.massMg)} mg`,
    ].join('\n')
  }
  if (mode.value === 'conc' && prepResult.value) {
    return [
      `目标配制浓度: ${formatNum(prepResult.value.concMgPerMl)} mg/mL (${formatNum(prepResult.value.concPercent)}%)`,
      `配制总液 (含 ${reservePct.value}% 预留): ${formatNum(prepResult.value.totalMl)} mL`,
      `称药量: ${formatNum(prepResult.value.weighMg)} mg | 单只给药: ${formatNum(prepResult.value.singleMl)} mL`,
    ].join('\n')
  }
  return ''
})

const weightHint = computed(() => SPECIES.find((s) => s.id === speciesId.value)?.weightHint ?? '')
</script>

<template>
  <div>
    <div class="seg" role="tablist" aria-label="计算模式">
      <button type="button" :class="{ on: mode === 'volume' }" @click="mode = 'volume'">
        算给药体积
      </button>
      <button type="button" :class="{ on: mode === 'conc' }" @click="mode = 'conc'">
        反算配制浓度
      </button>
    </div>

    <ReadoutCard
      :label="readout.label"
      :value="readout.value"
      :unit="readout.unit"
      :stats="readout.stats"
      :copy-text="copyBlob"
      empty="请填入剂量、体重和浓度"
    />

    <p v-if="mode === 'volume' && volResult?.warnings.length" class="warn-box">
      {{ volResult.warnings[0] }}
    </p>

    <div class="group-label">
      <span>实验种属</span>
      <span>默认体重 {{ weightHint }}</span>
    </div>
    <SpeciesChips :model-value="speciesId" :options="SPECIES" @update:model-value="onSpeciesSelect" />

    <div class="group-label">
      <span>{{ mode === 'volume' ? '给药参数' : '配制参数' }}</span>
    </div>
    <section class="card">
      <NumberField v-model="dose" label="给药剂量" unit="mg/kg" hint="如 10" />
      <NumberField
        v-model="bw"
        label="动物体重"
        :unit-options="['g', 'kg']"
        :unit-value="bwUnit"
        :hint="weightHint"
        @update:unit-value="onBwUnitChange"
      />
      <NumberField
        v-if="mode === 'volume'"
        v-model="conc"
        label="制剂浓度"
        :unit-options="['mg/mL', '%']"
        :unit-value="concKind"
        hint="如 2"
        @update:unit-value="onConcUnitChange"
      />
      <NumberField
        v-else
        v-model="targetMlPerKg"
        label="给药体积比例"
        sub="常用 5 或 10 mL/kg"
        unit="mL/kg"
        hint="如 10"
      />
      <StepperRow v-model="count" label="动物只数" :min="1" :max="500" />
      <NumberField
        v-if="mode === 'volume'"
        :model-value="limit"
        label="体积上限提醒"
        unit="mL/kg"
        hint="默认 10"
        @update:model-value="onLimitInput"
      />
      <NumberField
        v-else
        v-model="reservePct"
        label="配制预留"
        sub="覆盖死体积与移液损耗"
        unit="%"
        hint="默认 20"
      />
    </section>

    <template v-if="mode === 'volume'">
      <div class="group-label">
        <span>常见途径参考上限（点击填入）</span>
      </div>
      <div class="route-row">
        <button
          v-for="r in ROUTE_PRESETS"
          :key="r.id"
          type="button"
          class="route-btn"
          :class="{ on: routeId === r.id }"
          @click="onSelectRoute(r.id, r.limitMlPerKg)"
        >
          <span>{{ r.label }}</span>
          <small class="num">{{ r.limitMlPerKg }} mL/kg</small>
        </button>
      </div>
    </template>
    <template v-else>
      <div class="group-label">
        <span>常用体积比例</span>
      </div>
      <div class="route-row">
        <button
          v-for="v in [5, 10, 15, 20]"
          :key="v"
          type="button"
          class="route-btn"
          :class="{ on: targetMlPerKg === String(v) }"
          @click="targetMlPerKg = String(v)"
        >
          <span class="num">{{ v }} mL/kg</span>
        </button>
      </div>
    </template>

    <FormulaFold>
      <template v-if="mode === 'volume'">
        <p><code>单只体积 (mL) = 剂量 (mg/kg) × 体重 (kg) ÷ 浓度 (mg/mL)</code></p>
        <p>1% w/v = 10 mg/mL。给药体积上限依种属、溶媒和途径而异（例如小鼠尾静脉常见 ≤ 5 mL/kg，灌胃常取 10 mL/kg）。</p>
      </template>
      <template v-else>
        <p><code>需配浓度 (mg/mL) = 剂量 (mg/kg) ÷ 给药体积比例 (mL/kg)</code></p>
        <p><code>配制总液 = 单只体积 × 只数 × (1 + 预留%)</code>，<code>称药量 = 浓度 × 总液</code>。</p>
      </template>
    </FormulaFold>
    <Disclaimer />
  </div>
</template>

<style scoped>
.route-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

.route-btn {
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 8px;
  padding: 7px 4px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  font-weight: 500;
  color: var(--ink-2);
}

.route-btn small {
  font-size: 10.5px;
  color: var(--ink-3);
}

.route-btn.on {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
}

.route-btn.on small {
  color: var(--accent);
}
</style>
