<script setup lang="ts">
import { computed, inject, onMounted, ref, watch } from 'vue'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ReadoutCard from '../components/ReadoutCard.vue'
import {
  MASS_UNITS,
  MOLAR_UNITS,
  convertConcentration,
  isMolarUnit,
  type ConcUnit,
} from '../calc/units'
import { formatNum, parseNum, positive } from '../calc/format'
import { copyText } from '../lib/copyText'
import { clearState, loadState, saveState } from '../lib/storage'

const STORAGE_KEY = 'pk_calc_units_v1'
const DEFAULTS = { mw: '500', value: '10', unit: 'µM' as ConcUnit }

const init = loadState(STORAGE_KEY, DEFAULTS)
const mw = ref(init.mw)
const value = ref(init.value)
const unit = ref<ConcUnit>(init.unit)
const copiedUnit = ref<ConcUnit | null>(null)

watch([mw, value, unit], () => {
  saveState(STORAGE_KEY, { mw: mw.value, value: value.value, unit: unit.value })
})

const registerReset = inject<((fn: (() => void) | null) => void) | undefined>('registerReset')
onMounted(() => {
  registerReset?.(() => {
    mw.value = DEFAULTS.mw
    value.value = DEFAULTS.value
    unit.value = DEFAULTS.unit
    clearState(STORAGE_KEY)
  })
})

const result = computed(() => {
  const mwN = parseNum(mw.value)
  const v = parseNum(value.value)
  if (!positive(mwN) || v === null || v < 0) return null
  return convertConcentration(v, unit.value, mwN)
})

const readout = computed(() => {
  if (!result.value) {
    return { label: '换算结果', value: '', unit: '', stats: [] }
  }
  const fromMolar = isMolarUnit(unit.value)
  if (fromMolar) {
    return {
      label: '质量浓度（主参考）',
      value: formatNum(result.value.mass['ng/mL']),
      unit: 'ng/mL',
      stats: [
        { label: 'µg/mL (mg/L)', value: formatNum(result.value.mass['µg/mL']) },
        { label: 'µM', value: formatNum(result.value.molar['µM']) },
        { label: 'nM', value: formatNum(result.value.molar.nM) },
      ],
    }
  }
  return {
    label: '摩尔浓度（主参考）',
    value: formatNum(result.value.molar['µM']),
    unit: 'µM',
    stats: [
      { label: 'nM', value: formatNum(result.value.molar.nM) },
      { label: 'ng/mL', value: formatNum(result.value.mass['ng/mL']) },
      { label: 'µg/mL', value: formatNum(result.value.mass['µg/mL']) },
    ],
  }
})

const copyBlob = computed(() => {
  if (!result.value) return ''
  return [
    `MW: ${mw.value} g/mol`,
    `输入: ${value.value} ${unit.value}`,
    ...MOLAR_UNITS.map((u) => `${u}\t${formatNum(result.value!.molar[u])}`),
    ...MASS_UNITS.map((u) => `${u}\t${formatNum(result.value!.mass[u])}`),
  ].join('\n')
})

async function copySingle(u: ConcUnit, val: number) {
  const ok = await copyText(`${formatNum(val)} ${u}`)
  if (!ok) return
  copiedUnit.value = u
  window.setTimeout(() => {
    if (copiedUnit.value === u) copiedUnit.value = null
  }, 1200)
}
</script>

<template>
  <div>
    <ReadoutCard
      :label="readout.label"
      :value="readout.value"
      :unit="readout.unit"
      :stats="readout.stats"
      :copy-text="copyBlob"
      empty="请输入正数分子量与浓度"
    />

    <div class="group-label">
      <span>输入参数</span>
    </div>
    <section class="card">
      <NumberField v-model="mw" label="分子量 MW" unit="g/mol" hint="如 500" />
      <NumberField v-model="value" label="已知浓度" :unit="unit" hint="输入数值" />
    </section>

    <div class="group-label">
      <span>输入单位</span>
    </div>
    <section class="unit-groups">
      <div class="u-row">
        <span class="u-tag">摩尔</span>
        <div class="u-btns">
          <button
            v-for="u in MOLAR_UNITS"
            :key="u"
            type="button"
            class="u-chip"
            :class="{ on: unit === u }"
            @click="unit = u"
          >
            {{ u }}
          </button>
        </div>
      </div>
      <div class="u-row">
        <span class="u-tag">质量</span>
        <div class="u-btns">
          <button
            v-for="u in MASS_UNITS"
            :key="u"
            type="button"
            class="u-chip"
            :class="{ on: unit === u }"
            @click="unit = u"
          >
            {{ u }}
          </button>
        </div>
      </div>
    </section>

    <template v-if="result">
      <div class="group-label">
        <span>完整换算对照</span>
        <span>点击单行可复制</span>
      </div>
      <section class="card table-grid">
        <div class="col">
          <div class="col-h">摩尔浓度</div>
          <button
            v-for="u in MOLAR_UNITS"
            :key="u"
            type="button"
            class="cell"
            :class="{ hi: u === unit }"
            @click="copySingle(u, result.molar[u])"
          >
            <span class="c-u">{{ copiedUnit === u ? '已复制' : u }}</span>
            <span class="c-v num">{{ formatNum(result.molar[u]) }}</span>
          </button>
        </div>
        <div class="col">
          <div class="col-h">质量浓度</div>
          <button
            v-for="u in MASS_UNITS"
            :key="u"
            type="button"
            class="cell"
            :class="{ hi: u === unit }"
            @click="copySingle(u, result.mass[u])"
          >
            <span class="c-u">{{ copiedUnit === u ? '已复制' : u }}</span>
            <span class="c-v num">{{ formatNum(result.mass[u]) }}</span>
          </button>
        </div>
      </section>
    </template>

    <FormulaFold>
      <p><code>ng/mL = µM × MW</code></p>
      <p><code>µM = ng/mL ÷ MW</code></p>
      <p>推导：1 µM = 1 nmol/mL，乘分子量（g/mol = ng/nmol）即为 ng/mL；1 mg/L 数值上等于 1 µg/mL。</p>
    </FormulaFold>
    <Disclaimer />
  </div>
</template>

<style scoped>
.unit-groups {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.u-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.u-tag {
  font-size: 12px;
  color: var(--ink-3);
  width: 28px;
  flex: 0 0 auto;
}

.u-btns {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  flex: 1 1 auto;
}

.u-chip {
  border: 1px solid var(--line);
  background: var(--surface-subtle);
  color: var(--ink-2);
  border-radius: 7px;
  padding: 6px 2px;
  font-size: 12.5px;
  font-weight: 500;
  text-align: center;
}

.u-chip.on {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}

.table-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.col + .col {
  border-left: 1px solid var(--line);
}

.col-h {
  padding: 8px 12px;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--ink-3);
  background: var(--surface-subtle);
  border-bottom: 1px solid var(--line);
}

.cell {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
  padding: 10px 12px;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 6px;
  text-align: left;
}

.cell:last-child {
  border-bottom: 0;
}

.cell:active {
  background: #edf4f0;
}

.cell.hi {
  background: var(--accent-soft);
}

.c-u {
  font-size: 12px;
  color: var(--ink-3);
  flex: 0 0 auto;
}

.cell.hi .c-u {
  color: var(--accent);
  font-weight: 600;
}

.c-v {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  text-align: right;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
