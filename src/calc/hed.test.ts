import { describe, expect, it } from 'vitest'
import {
  animalDoseFromHumanKm,
  animalDoseFromHumanWeight,
  hedFromKm,
  hedFromWeight,
  mrsdFromHed,
  totalDoseMg,
} from './hed'

describe('hedFromKm', () => {
  it('converts mouse 10 mg/kg using FDA km 3 / 37', () => {
    const hed = hedFromKm(10, 3)
    expect(hed).toBeCloseTo(10 * (3 / 37), 10)
    expect(hed).toBeCloseTo(0.8108, 3)
  })

  it('converts rat 10 mg/kg using km 6 / 37', () => {
    expect(hedFromKm(10, 6)).toBeCloseTo(10 * (6 / 37), 10)
  })
})

describe('animalDoseFromHumanKm', () => {
  it('converts human 1 mg/kg to mouse dose using 37 / 3', () => {
    expect(animalDoseFromHumanKm(1, 3)).toBeCloseTo(37 / 3, 10)
  })
})

describe('hedFromWeight & reverse', () => {
  it('uses W^0.33 allometric scaling', () => {
    const hed = hedFromWeight(10, 0.02, 70)
    expect(hed).toBeCloseTo(10 * (0.02 / 70) ** 0.33, 10)
    expect(animalDoseFromHumanWeight(hed!, 0.02, 70)).toBeCloseTo(10, 10)
  })
})

describe('totalDoseMg & mrsdFromHed', () => {
  it('multiplies HED by human body weight and divides by safety factor', () => {
    expect(totalDoseMg(0.81, 70)).toBeCloseTo(56.7, 10)
    expect(mrsdFromHed(0.81, 10)).toBeCloseTo(0.081, 10)
    expect(mrsdFromHed(0.81, 0)).toBeNull()
  })
})
