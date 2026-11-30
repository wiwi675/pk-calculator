import { HUMAN_KM } from '../data/species'

export type HedMethod = 'km' | 'allometric'
export type HedDirection = 'animalToHuman' | 'humanToAnimal'

export function hedFromKm(
  animalDoseMgPerKg: number,
  animalKm: number,
  humanKm = HUMAN_KM,
): number | null {
  if (!Number.isFinite(animalDoseMgPerKg) || animalDoseMgPerKg < 0) return null
  if (!Number.isFinite(animalKm) || animalKm <= 0) return null
  if (!Number.isFinite(humanKm) || humanKm <= 0) return null
  return animalDoseMgPerKg * (animalKm / humanKm)
}

export function hedFromWeight(
  animalDoseMgPerKg: number,
  animalKg: number,
  humanKg: number,
): number | null {
  if (!Number.isFinite(animalDoseMgPerKg) || animalDoseMgPerKg < 0) return null
  if (!Number.isFinite(animalKg) || animalKg <= 0) return null
  if (!Number.isFinite(humanKg) || humanKg <= 0) return null
  return animalDoseMgPerKg * (animalKg / humanKg) ** 0.33
}

export function animalDoseFromHumanKm(
  humanDoseMgPerKg: number,
  animalKm: number,
  humanKm = HUMAN_KM,
): number | null {
  if (!Number.isFinite(humanDoseMgPerKg) || humanDoseMgPerKg < 0) return null
  if (!Number.isFinite(animalKm) || animalKm <= 0) return null
  if (!Number.isFinite(humanKm) || humanKm <= 0) return null
  return humanDoseMgPerKg * (humanKm / animalKm)
}

export function animalDoseFromHumanWeight(
  humanDoseMgPerKg: number,
  animalKg: number,
  humanKg: number,
): number | null {
  if (!Number.isFinite(humanDoseMgPerKg) || humanDoseMgPerKg < 0) return null
  if (!Number.isFinite(animalKg) || animalKg <= 0) return null
  if (!Number.isFinite(humanKg) || humanKg <= 0) return null
  return humanDoseMgPerKg * (humanKg / animalKg) ** 0.33
}

export function totalDoseMg(doseMgPerKg: number, weightKg: number): number | null {
  if (!Number.isFinite(doseMgPerKg) || doseMgPerKg < 0) return null
  if (!Number.isFinite(weightKg) || weightKg <= 0) return null
  return doseMgPerKg * weightKg
}

export function mrsdFromHed(hedMgPerKg: number, safetyFactor: number): number | null {
  if (!Number.isFinite(hedMgPerKg) || hedMgPerKg < 0) return null
  if (!Number.isFinite(safetyFactor) || safetyFactor <= 0) return null
  return hedMgPerKg / safetyFactor
}
