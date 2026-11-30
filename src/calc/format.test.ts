import { describe, expect, it } from 'vitest'
import { formatNum, parseNum } from './format'

describe('formatNum', () => {
  it('trims to significant figures', () => {
    expect(formatNum(0.81081081)).toBe('0.8108')
  })

  it('uses scientific notation for tiny values', () => {
    expect(formatNum(1e-7)).toMatch(/e/i)
  })
})

describe('parseNum', () => {
  it('parses decimals and ignores commas', () => {
    expect(parseNum('1,000.5')).toBe(1000.5)
    expect(parseNum('  ')).toBeNull()
    expect(parseNum('abc')).toBeNull()
  })
})
