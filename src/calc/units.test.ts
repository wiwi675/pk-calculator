import { describe, expect, it } from 'vitest'
import { convertConcentration } from './units'

describe('convertConcentration', () => {
  it('converts 10 µM of MW 500 to 5000 ng/mL', () => {
    const r = convertConcentration(10, 'µM', 500)
    expect(r).not.toBeNull()
    expect(r!.mass['ng/mL']).toBe(5000)
    expect(r!.mass['µg/mL']).toBe(5)
    expect(r!.mass['mg/L']).toBe(5)
    expect(r!.molar.nM).toBe(10000)
    expect(r!.molar.mM).toBe(0.01)
  })

  it('converts mass back to molar', () => {
    const r = convertConcentration(5000, 'ng/mL', 500)
    expect(r!.molar['µM']).toBe(10)
  })

  it('treats mg/L as µg/mL', () => {
    const r = convertConcentration(1, 'mg/L', 250)
    expect(r!.mass['ng/mL']).toBe(1000)
    expect(r!.molar['µM']).toBe(4)
  })

  it('rejects non-positive MW', () => {
    expect(convertConcentration(10, 'µM', 0)).toBeNull()
    expect(convertConcentration(10, 'µM', -1)).toBeNull()
  })
})
