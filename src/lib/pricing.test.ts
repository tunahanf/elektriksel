import { describe, expect, it } from 'vitest'
import { MARKET, currentThreshold, switchThreshold } from './pricing'

describe('switchThreshold', () => {
  it('mesken eşiğini 1,05 katsayısıyla hesaplar', () => {
    expect(switchThreshold(2500, 'mesken', 500)).toBeCloseTo(3.15)
  })

  it('ticarethane ve sanayi eşiğini 1,0938 katsayısıyla hesaplar', () => {
    expect(switchThreshold(2500, 'ticarethane', 500)).toBeCloseTo(3.2814)
    expect(switchThreshold(2500, 'sanayi', 500)).toBeCloseTo(3.2814)
  })

  it('geçersiz piyasa fiyatında hata verir', () => {
    expect(() => switchThreshold(Number.NaN, 'mesken', 500)).toThrow()
    expect(() => switchThreshold(-1, 'mesken', 500)).toThrow()
    expect(() => switchThreshold(2500, 'mesken', Number.NaN)).toThrow()
  })
})

describe('currentThreshold', () => {
  it('piyasa fiyatı ve destek maliyetini aynı 12 aydan alır', () => {
    expect(MARKET.monthly).toHaveLength(12)
    expect(MARKET.monthly.every((m) => Number.isFinite(m.ptfTlMwh) && Number.isFinite(m.supportTlMwh))).toBe(true)
    expect(currentThreshold('mesken')).toBeCloseTo(((MARKET.ptfAnnualAvgTlMwh + MARKET.supportAnnualAvgTlMwh) / 1000) * 1.05)
  })
})
