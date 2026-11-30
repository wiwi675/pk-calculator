/** 1% w/v = 10 mg/mL */
export function percentToMgPerMl(percent: number): number {
  return percent * 10
}

export type DoseVolumeResult = {
  singleMl: number
  totalMl: number
  mlPerKg: number
  massMg: number
  warnings: string[]
}

export function doseVolume(opts: {
  doseMgPerKg: number
  bodyWeightKg: number
  concMgPerMl: number
  animalCount?: number
  typicalLimitMlPerKg?: number
}): DoseVolumeResult | null {
  const {
    doseMgPerKg,
    bodyWeightKg,
    concMgPerMl,
    animalCount = 1,
    typicalLimitMlPerKg = 10,
  } = opts

  if (![doseMgPerKg, bodyWeightKg, concMgPerMl, animalCount].every(Number.isFinite)) return null
  if (doseMgPerKg < 0 || bodyWeightKg <= 0 || concMgPerMl <= 0 || animalCount <= 0) return null

  const massMg = doseMgPerKg * bodyWeightKg
  const singleMl = massMg / concMgPerMl
  const mlPerKg = singleMl / bodyWeightKg
  const warnings: string[] = []
  if (mlPerKg > typicalLimitMlPerKg) {
    warnings.push(
      `约 ${mlPerKg.toFixed(1)} mL/kg，超过常见上限 ${typicalLimitMlPerKg} mL/kg。可提高制剂浓度或核对剂量。`,
    )
  }

  return {
    singleMl,
    totalMl: singleMl * animalCount,
    mlPerKg,
    massMg,
    warnings,
  }
}
