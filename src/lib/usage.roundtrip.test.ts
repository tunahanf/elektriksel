import { describe, expect, it } from 'vitest'
import { parseNumber } from './usage'

describe('kutulara yazılan biçimli sayılar geri okunabilir', () => {
  const f = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 })
  it.each([520, 1_960_000, 24_000_000, 420.5, 18_000])('%d', (n) => {
    expect(parseNumber(f.format(n))).toBe(n)
  })
})
