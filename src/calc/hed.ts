import { HUMAN_KM } from '../data/species'

export type HedMethod = 'km' | 'allometric'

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

export function totalDoseMg(hedMgPerKg: number, humanKg: number): number | null {
  if (!Number.isFinite(hedMgPerKg) || hedMgPerKg < 0) return null
  if (!Number.isFinite(humanKg) || humanKg <= 0) return null
  return hedMgPerKg * humanKg
}
