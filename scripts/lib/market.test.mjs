import { describe, expect, it } from 'vitest'
import { completedMonths, latestSupportCosts, summarizeMarket } from './market.mjs'

describe('completedMonths', () => {
  it('içinde bulunulan ayı saymadan geriye doğru tam ayları verir', () => {
    const r = completedMonths('2026-12-26', 13)
    expect(r).toHaveLength(13)
    expect(r[0]).toEqual({ month: '2025-11', start: '2025-11-01', end: '2025-11-30' })
    expect(r.at(-1)).toEqual({ month: '2026-11', start: '2026-11-01', end: '2026-11-30' })
  })

  it('ocakta önceki yıla geçer, şubatın gün sayısını bilir', () => {
    expect(completedMonths('2028-03-01', 2)).toEqual([
      { month: '2028-01', start: '2028-01-01', end: '2028-01-31' },
      { month: '2028-02', start: '2028-02-01', end: '2028-02-29' },
    ])
  })
})

describe('latestSupportCosts', () => {
  it('her ay için en son yayımlanan sürümü alır', () => {
    const at = (m) => `${m}-01T00:00:00+03:00`
    const costs = latestSupportCosts([
      { period: at('2026-10'), version: at('2026-11'), supplierUnitCost: 430.4 },
      { period: at('2026-10'), version: at('2026-10'), supplierUnitCost: 429.1 },
      { period: at('2026-11'), version: at('2026-11'), supplierUnitCost: 386.8 },
      { period: at('2026-12'), version: at('2026-12'), supplierUnitCost: null },
    ])
    expect(Object.fromEntries(costs)).toEqual({ '2026-10': 430.4, '2026-11': 386.8 })
  })
})

describe('summarizeMarket', () => {
  const month = (i, over = {}) => ({ month: `M${String(i).padStart(2, '0')}`, ptfTlMwh: 2000, supportTlMwh: 500, hours: 700, ...over })
  const range = (n) => Array.from({ length: n }, (_, i) => month(i))

  it('destek maliyeti yayımlanmamış ayı dışarıda bırakıp son 12 ayı kullanır', () => {
    const r = summarizeMarket([...range(12), month(12, { supportTlMwh: undefined, ptfTlMwh: 9999 })])
    expect(r.monthly).toHaveLength(12)
    expect(r.ptfAnnualAvgTlMwh).toBe(2000)
    expect(r.supportAnnualAvgTlMwh).toBe(500)
  })

  it('ortalamaları saat sayısıyla ağırlıklandırır', () => {
    const r = summarizeMarket([...range(11), month(11, { ptfTlMwh: 3000, supportTlMwh: 0, hours: 7700 })])
    expect(r.ptfAnnualAvgTlMwh).toBe(2500)
    expect(r.supportAnnualAvgTlMwh).toBe(250)
  })

  it('12 ay tamamlanmıyorsa hata verir', () => {
    expect(() => summarizeMarket(range(11))).toThrow(/12/)
  })
})
