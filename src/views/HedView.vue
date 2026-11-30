<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Disclaimer from '../components/Disclaimer.vue'
import FormulaFold from '../components/FormulaFold.vue'
import NumberField from '../components/NumberField.vue'
import ResultTape from '../components/ResultTape.vue'
import SpeciesChips from '../components/SpeciesChips.vue'
import { formatNum, parseNum } from '../calc/format'
import { hedFromKm, hedFromWeight, totalDoseMg, type HedMethod } from '../calc/hed'
import { ANIMAL_SPECIES, HUMAN_KM, type SpeciesId } from '../data/species'

const method = ref<HedMethod>('km')
const speciesId = ref<SpeciesId>('mouse')
const dose = ref('10')
const animalKg = ref('0.025')
const humanKg = ref('70')

const species = computed(
  () => ANIMAL_SPECIES.find((s) => s.id === speciesId.value) ?? ANIMAL_SPECIES[0],
)

watch(speciesId, (id) => {
  const s = ANIMAL_SPECIES.find((x) => x.id === id)
  if (s) animalKg.value = String(s.weightKg)
})

const hed = computed(() => {
  const doseN = parseNum(dose.value)
  if (doseN === null || doseN < 0) return null
  if (method.value === 'km') {
    return hedFromKm(doseN, species.value.km)
  }
  const a = parseNum(animalKg.value)
  const h = parseNum(humanKg.value)
  if (a === null || h === null) return null
  return hedFromWeight(doseN, a, h)
})

const total = computed(() => {
  const h = parseNum(humanKg.value)
  if (hed.value === null || h === null) return null
  return totalDoseMg(hed.value, h)
})

const rows = computed(() => {
  if (hed.value === null) return []
  const out: { label: string; value: string; unit?: string; primary?: boolean }[] = [
    { label: 'HED', value: formatNum(hed.value), unit: 'mg/kg', primary: true },
  ]
  if (total.value !== null) {
    out.push({
      label: `${humanKg.value || '—'} kg 人总剂量`,
      value: formatNum(total.value),
      unit: 'mg',
    })
  }
  if (method.value === 'km') {
    out.push({
      label: 'FDA 除数',
      value: String(species.value.hedDivisor),
    })
  }
  return out
})

const copyBlob = computed(() => {
  if (hed.value === null) return ''
  return rows.value.map((r) => `${r.label} ${r.value} ${r.unit ?? ''}`).join('\n')
})
</script>

<template>
  <div>
    <h1 class="title">人等效剂量</h1>
    <p class="desc">用体表面积把动物剂量粗换成人口径。不考虑种属代谢、蛋白结合或生物利用度差异。</p>

    <div class="seg">
      <button type="button" :class="{ on: method === 'km' }" @click="method = 'km'">
        标准 Km 表
      </button>
      <button type="button" :class="{ on: method === 'allometric' }" @click="method = 'allometric'">
        按体重换算
      </button>
    </div>

    <p class="hint">动物种属</p>
    <SpeciesChips v-model="speciesId" :options="ANIMAL_SPECIES" />

    <NumberField v-model="dose" label="动物剂量" unit="mg/kg" hint="例如 10" />
    <NumberField
      v-if="method === 'allometric'"
      v-model="animalKg"
      label="动物体重"
      unit="kg"
      :hint="species.weightHint"
    />
    <NumberField v-model="humanKg" label="人体重" unit="kg" hint="默认 70" />

    <ResultTape :rows="rows" :copy-text="copyBlob" />

    <FormulaFold>
      <p v-if="method === 'km'">
        <code>HED (mg/kg) = 动物剂量 × (动物 Km / {{ HUMAN_KM }})</code>
      </p>
      <p v-else>
        <code>HED = 动物剂量 × (动物体重 / 人体重)<sup>0.33</sup></code>
      </p>
      <p>
        Km 法来自 FDA 2005 年指导原则表 1，人 Km = 37（对应 60 kg）。总毫克数 = HED × 你填的人体重。
        小鼠常用除数 12.3，大鼠 6.2。未列入种属或体重明显偏离表内范围时，用按体重换算。
      </p>
    </FormulaFold>
    <Disclaimer
      text="这是粗估，不是临床起始剂量。未计入种属间清除率、蛋白结合和吸收差异，不能用于人体给药决策。"
    />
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
  margin: 14px 0 8px;
  font-size: 13px;
  color: var(--ink-soft);
}
.seg {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid var(--copper);
  margin-bottom: 8px;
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
</style>
