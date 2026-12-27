import { describe, expect, it } from 'vitest'
import { formatPercent } from './format'

describe('formatPercent', () => {
  it('limite ulaşmadan yüzde 100 göstermez', () => {
    expect(formatPercent(2990 / 3000)).toBe('%99')
    expect(formatPercent(1)).toBe('%100')
    expect(formatPercent(1.65)).toBe('%165')
  })
})
