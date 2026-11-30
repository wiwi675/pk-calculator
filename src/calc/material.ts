export const DOSE_FREQ = [
  { id: 'single', label: '单次', desc: '整期给药 1 次', perDay: null },
  { id: 'qd', label: 'QD', desc: '每日 1 次', perDay: 1 },
  { id: 'bid', label: 'BID', desc: '每日 2 次', perDay: 2 },
  { id: 'tid', label: 'TID', desc: '每日 3 次', perDay: 3 },
  { id: 'q2d', label: 'Q2D', desc: '隔日 1 次', perDay: 0.5 },
  { id: 'qw', label: 'QW', desc: '每周 1 次', perDay: 1 / 7 },
] as const

export type DoseFreqId = (typeof DOSE_FREQ)[number]['id']

export type MaterialInput = {
  doseMgPerKg: number
  bodyWeightKg: number
  groups: number
  animalsPerGroup: number
  days: number
  dosesPerDay: number
  reserveFraction: number
  /** 游离碱占比 / 纯度（0 < x <= 1），默认 1；例如盐型含游离碱 85% 填 0.85 */
  freeBaseFraction?: number
  /** 单次给药模式时直接指定每只总次数 */
  totalDosesOverride?: number
}

export type MaterialResult = {
  animals: number
  doses: number
  baseMg: number
  totalMg: number
  weighMg: number
  totalG: number
  weighG: number
}

export function estimateMaterial(input: MaterialInput): MaterialResult | null {
  const {
    doseMgPerKg,
    bodyWeightKg,
    groups,
    animalsPerGroup,
    days,
    dosesPerDay,
    reserveFraction,
    freeBaseFraction = 1,
    totalDosesOverride,
  } = input

  if (
    ![
      doseMgPerKg,
      bodyWeightKg,
      groups,
      animalsPerGroup,
      days,
      dosesPerDay,
      reserveFraction,
      freeBaseFraction,
    ].every(Number.isFinite)
  ) {
    return null
  }
  if (doseMgPerKg < 0 || reserveFraction < 0) return null
  if (bodyWeightKg <= 0 || groups <= 0 || animalsPerGroup <= 0) return null
  if (freeBaseFraction <= 0 || freeBaseFraction > 1) return null

  const doses =
    totalDosesOverride !== undefined ? totalDosesOverride : days * dosesPerDay
  if (!Number.isFinite(doses) || doses <= 0) return null

  const animals = groups * animalsPerGroup
  const baseMg = doseMgPerKg * bodyWeightKg * animals * doses
  const totalMg = baseMg * (1 + reserveFraction)
  const weighMg = totalMg / freeBaseFraction
  return {
    animals,
    doses,
    baseMg,
    totalMg,
    weighMg,
    totalG: totalMg / 1000,
    weighG: weighMg / 1000,
  }
}
