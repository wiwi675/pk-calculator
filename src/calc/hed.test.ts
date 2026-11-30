import { describe, expect, it } from 'vitest'
import { hedFromKm, hedFromWeight, totalDoseMg } from './hed'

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

describe('hedFromWeight', () => {
  it('uses W^0.33 allometric scaling', () => {
    const hed = hedFromWeight(10, 0.02, 70)
    expect(hed).toBeCloseTo(10 * (0.02 / 70) ** 0.33, 10)
  })
})

describe('totalDoseMg', () => {
  it('multiplies HED by human body weight', () => {
    expect(totalDoseMg(0.81, 70)).toBeCloseTo(56.7, 10)
  })
})
