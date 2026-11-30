import { describe, expect, it } from 'vitest'
import { doseVolume, percentToMgPerMl, requiredConcentration } from './doseVolume'

describe('percentToMgPerMl', () => {
  it('treats 1% w/v as 10 mg/mL', () => {
    expect(percentToMgPerMl(1)).toBe(10)
    expect(percentToMgPerMl(0.5)).toBe(5)
  })
})

describe('doseVolume', () => {
  it('computes mouse 10 mg/kg at 2 mg/mL', () => {
    const r = doseVolume({
      doseMgPerKg: 10,
      bodyWeightKg: 0.025,
      concMgPerMl: 2,
      animalCount: 6,
    })
    expect(r).not.toBeNull()
    expect(r!.massMg).toBeCloseTo(0.25, 10)
    expect(r!.singleMl).toBeCloseTo(0.125, 10)
    expect(r!.singleUl).toBeCloseTo(125, 10)
    expect(r!.totalMl).toBeCloseTo(0.75, 10)
    expect(r!.mlPerKg).toBeCloseTo(5, 10)
    expect(r!.warnings).toHaveLength(0)
  })

  it('warns when volume exceeds typical mL/kg limit', () => {
    const r = doseVolume({
      doseMgPerKg: 10,
      bodyWeightKg: 0.025,
      concMgPerMl: 0.5,
      typicalLimitMlPerKg: 10,
    })
    expect(r!.mlPerKg).toBeCloseTo(20, 10)
    expect(r!.warnings.length).toBeGreaterThan(0)
  })

  it('rejects zero concentration', () => {
    expect(
      doseVolume({
        doseMgPerKg: 10,
        bodyWeightKg: 0.025,
        concMgPerMl: 0,
      }),
    ).toBeNull()
  })
})

describe('requiredConcentration', () => {
  it('back-calculates formulation concentration and weighing mass', () => {
    const r = requiredConcentration({
      doseMgPerKg: 10,
      targetMlPerKg: 10,
      bodyWeightKg: 0.025,
      animalCount: 6,
      reserveFraction: 0.2,
    })
    expect(r).not.toBeNull()
    expect(r!.concMgPerMl).toBeCloseTo(1, 10)
    expect(r!.concPercent).toBeCloseTo(0.1, 10)
    expect(r!.singleMl).toBeCloseTo(0.25, 10)
    expect(r!.singleUl).toBeCloseTo(250, 10)
    expect(r!.totalMl).toBeCloseTo(1.8, 10)
    expect(r!.weighMg).toBeCloseTo(1.8, 10)
  })
})
