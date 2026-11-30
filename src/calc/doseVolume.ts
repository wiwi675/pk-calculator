/** 1% w/v = 10 mg/mL */
export function percentToMgPerMl(percent: number): number {
  return percent * 10
}

export const ROUTE_PRESETS = [
  { id: 'po', label: 'PO 灌胃', limitMlPerKg: 10 },
  { id: 'iv', label: 'IV 静脉', limitMlPerKg: 5 },
  { id: 'ip', label: 'IP 腹腔', limitMlPerKg: 10 },
  { id: 'sc', label: 'SC 皮下', limitMlPerKg: 5 },
] as const

export type DoseVolumeResult = {
  singleMl: number
  singleUl: number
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
      `给药体积 ${mlPerKg.toFixed(1)} mL/kg 超过参考上限 ${typicalLimitMlPerKg} mL/kg，建议提高制剂浓度或复核给药方案。`,
    )
  }

  return {
    singleMl,
    singleUl: singleMl * 1000,
    totalMl: singleMl * animalCount,
    mlPerKg,
    massMg,
    warnings,
  }
}

export type PrepConcResult = {
  concMgPerMl: number
  concPercent: number
  singleMl: number
  singleUl: number
  totalMl: number
  weighMg: number
}

/** 已知目标剂量和给药体积比例（如 10 mL/kg），反算配制浓度与称样量 */
export function requiredConcentration(opts: {
  doseMgPerKg: number
  targetMlPerKg: number
  bodyWeightKg: number
  animalCount?: number
  reserveFraction?: number
}): PrepConcResult | null {
  const {
    doseMgPerKg,
    targetMlPerKg,
    bodyWeightKg,
    animalCount = 1,
    reserveFraction = 0.2,
  } = opts

  if (
    ![doseMgPerKg, targetMlPerKg, bodyWeightKg, animalCount, reserveFraction].every(
      Number.isFinite,
    )
  ) {
    return null
  }
  if (
    doseMgPerKg < 0 ||
    targetMlPerKg <= 0 ||
    bodyWeightKg <= 0 ||
    animalCount <= 0 ||
    reserveFraction < 0
  ) {
    return null
  }

  const concMgPerMl = doseMgPerKg / targetMlPerKg
  const singleMl = targetMlPerKg * bodyWeightKg
  const totalMl = singleMl * animalCount * (1 + reserveFraction)
  const weighMg = concMgPerMl * totalMl

  return {
    concMgPerMl,
    concPercent: concMgPerMl / 10,
    singleMl,
    singleUl: singleMl * 1000,
    totalMl,
    weighMg,
  }
}
