import { describe, expect, it } from 'vitest'
import { estimateMaterial } from './material'

describe('estimateMaterial', () => {
  it('estimates compound for a 7-day mouse PK-style study', () => {
    const r = estimateMaterial({
      doseMgPerKg: 10,
      bodyWeightKg: 0.025,
      groups: 3,
      animalsPerGroup: 6,
      days: 7,
      dosesPerDay: 1,
      reserveFraction: 0.2,
    })
    expect(r).not.toBeNull()
    expect(r!.animals).toBe(18)
    expect(r!.doses).toBe(7)
    expect(r!.baseMg).toBeCloseTo(31.5, 10)
    expect(r!.totalMg).toBeCloseTo(37.8, 10)
    expect(r!.weighMg).toBeCloseTo(37.8, 10)
    expect(r!.totalG).toBeCloseTo(0.0378, 10)
  })

  it('uses QW as 1/7 doses per day', () => {
    const r = estimateMaterial({
      doseMgPerKg: 10,
      bodyWeightKg: 0.025,
      groups: 1,
      animalsPerGroup: 10,
      days: 7,
      dosesPerDay: 1 / 7,
      reserveFraction: 0,
    })
    expect(r!.doses).toBeCloseTo(1, 10)
    expect(r!.totalMg).toBeCloseTo(2.5, 10)
  })

  it('supports single-dose override and salt/free-base adjustment', () => {
    const r = estimateMaterial({
      doseMgPerKg: 10,
      bodyWeightKg: 0.025,
      groups: 1,
      animalsPerGroup: 6,
      days: 1,
      dosesPerDay: 1,
      totalDosesOverride: 1,
      reserveFraction: 0.2,
      freeBaseFraction: 0.8,
    })
    expect(r).not.toBeNull()
    expect(r!.baseMg).toBeCloseTo(1.5, 10)
    expect(r!.totalMg).toBeCloseTo(1.8, 10)
    expect(r!.weighMg).toBeCloseTo(2.25, 10)
  })

  it('rejects invalid counts or purity', () => {
    expect(
      estimateMaterial({
        doseMgPerKg: 10,
        bodyWeightKg: 0.025,
        groups: 0,
        animalsPerGroup: 6,
        days: 7,
        dosesPerDay: 1,
        reserveFraction: 0,
      }),
    ).toBeNull()
    expect(
      estimateMaterial({
        doseMgPerKg: 10,
        bodyWeightKg: 0.025,
        groups: 1,
        animalsPerGroup: 6,
        days: 7,
        dosesPerDay: 1,
        reserveFraction: 0,
        freeBaseFraction: 1.2,
      }),
    ).toBeNull()
  })
})
