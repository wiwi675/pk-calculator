export const DOSE_FREQ = [
  { id: 'qd', label: 'QD 每日一次', perDay: 1 },
  { id: 'bid', label: 'BID 每日两次', perDay: 2 },
  { id: 'tid', label: 'TID 每日三次', perDay: 3 },
  { id: 'qw', label: 'QW 每周一次', perDay: 1 / 7 },
] as const

export type MaterialInput = {
  doseMgPerKg: number
  bodyWeightKg: number
  groups: number
  animalsPerGroup: number
  days: number
  dosesPerDay: number
  reserveFraction: number
}

export type MaterialResult = {
  animals: number
  doses: number
  baseMg: number
  totalMg: number
  totalG: number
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
  } = input

  if (
    ![doseMgPerKg, bodyWeightKg, groups, animalsPerGroup, days, dosesPerDay, reserveFraction].every(
      Number.isFinite,
    )
  ) {
    return null
  }
  if (doseMgPerKg < 0 || reserveFraction < 0) return null
  if (bodyWeightKg <= 0 || groups <= 0 || animalsPerGroup <= 0 || days <= 0 || dosesPerDay <= 0) {
    return null
  }

  const animals = groups * animalsPerGroup
  const doses = days * dosesPerDay
  const baseMg = doseMgPerKg * bodyWeightKg * animals * doses
  const totalMg = baseMg * (1 + reserveFraction)
  return { animals, doses, baseMg, totalMg, totalG: totalMg / 1000 }
}
