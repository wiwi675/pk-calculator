export type SpeciesId =
  | 'mouse'
  | 'rat'
  | 'hamster'
  | 'guineaPig'
  | 'rabbit'
  | 'cyno'
  | 'beagle'
  | 'minipig'
  | 'human'

export type Species = {
  id: SpeciesId
  name: string
  weightKg: number
  weightHint: string
  km: number
  /** FDA Table 1 除数：动物 mg/kg ÷ 该值 ≈ HED mg/kg */
  hedDivisor: number
}

export const HUMAN_KM = 37

export const SPECIES: Species[] = [
  { id: 'mouse', name: '小鼠', weightKg: 0.025, weightHint: '0.02–0.025 kg', km: 3, hedDivisor: 12.3 },
  { id: 'rat', name: '大鼠', weightKg: 0.25, weightHint: '0.18–0.25 kg', km: 6, hedDivisor: 6.2 },
  { id: 'hamster', name: '仓鼠', weightKg: 0.08, weightHint: '约 0.08 kg', km: 5, hedDivisor: 7.4 },
  { id: 'guineaPig', name: '豚鼠', weightKg: 0.4, weightHint: '约 0.4 kg', km: 8, hedDivisor: 4.6 },
  { id: 'rabbit', name: '兔', weightKg: 1.8, weightHint: '约 1.8 kg', km: 12, hedDivisor: 3.1 },
  { id: 'cyno', name: '食蟹猴', weightKg: 3, weightHint: '2.0–4.0 kg', km: 12, hedDivisor: 3.1 },
  { id: 'beagle', name: '比格犬', weightKg: 10, weightHint: '约 10 kg', km: 20, hedDivisor: 1.8 },
  { id: 'minipig', name: '小型猪', weightKg: 40, weightHint: '约 40 kg', km: 35, hedDivisor: 1.1 },
  { id: 'human', name: '人', weightKg: 70, weightHint: '60–70 kg', km: 37, hedDivisor: 1 },
]

export const ANIMAL_SPECIES = SPECIES.filter((s) => s.id !== 'human')

export function getSpecies(id: SpeciesId): Species {
  const found = SPECIES.find((s) => s.id === id)
  if (!found) throw new Error(`unknown species: ${id}`)
  return found
}
