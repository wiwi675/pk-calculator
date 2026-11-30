export const MOLAR_UNITS = ['nM', 'µM', 'mM', 'M'] as const
export const MASS_UNITS = ['ng/mL', 'µg/mL', 'mg/L', 'mg/mL'] as const

export type MolarUnit = (typeof MOLAR_UNITS)[number]
export type MassUnit = (typeof MASS_UNITS)[number]
export type ConcUnit = MolarUnit | MassUnit

const TO_UM: Record<MolarUnit, number> = {
  nM: 0.001,
  'µM': 1,
  mM: 1000,
  M: 1_000_000,
}

const TO_NG_ML: Record<MassUnit, number> = {
  'ng/mL': 1,
  'µg/mL': 1000,
  'mg/L': 1000,
  'mg/mL': 1_000_000,
}

export function isMolarUnit(unit: ConcUnit): unit is MolarUnit {
  return (MOLAR_UNITS as readonly string[]).includes(unit)
}

export type UnitConversion = {
  uM: number
  ngPerMl: number
  molar: Record<MolarUnit, number>
  mass: Record<MassUnit, number>
}

export function convertConcentration(
  value: number,
  unit: ConcUnit,
  mw: number,
): UnitConversion | null {
  if (!Number.isFinite(value) || value < 0) return null
  if (!Number.isFinite(mw) || mw <= 0) return null

  let uM: number
  if (isMolarUnit(unit)) {
    uM = value * TO_UM[unit]
  } else {
    uM = (value * TO_NG_ML[unit]) / mw
  }

  const ngPerMl = uM * mw

  return {
    uM,
    ngPerMl,
    molar: {
      nM: uM * 1000,
      'µM': uM,
      mM: uM / 1000,
      M: uM / 1_000_000,
    },
    mass: {
      'ng/mL': ngPerMl,
      'µg/mL': ngPerMl / 1000,
      'mg/L': ngPerMl / 1000,
      'mg/mL': ngPerMl / 1_000_000,
    },
  }
}
