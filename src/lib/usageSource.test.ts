import { describe, expect, it } from 'vitest'
import { analyzeSource, parseAnnualKwh, sourceRows } from './usageSource'

describe('analyzeSource', () => {
  it('tüketim yoksa analiz üretmez', () => {
    expect(analyzeSource({ kind: 'none' }, 'mesken')).toBeNull()
    expect(analyzeSource({ kind: 'monthly', rows: [] }, 'mesken')).toBeNull()
  })

  it('yıllık toplamı tamamlanmamış veri saymadan analiz eder', () => {
    expect(analyzeSource({ kind: 'annual', kwh: 5500 }, 'mesken')).toMatchObject({
      annualKwh: 5500,
      monthlyAvgKwh: 458,
      status: 'over',
      isAnnualized: false,
    })
  })

  it('aylık dökümü analiz eder', () => {
    const rows = Array.from({ length: 12 }, (_, i) => ({ label: `${i}`, kwh: 200 }))
    expect(analyzeSource({ kind: 'monthly', rows }, 'mesken')).toMatchObject({ annualKwh: 2400, monthsProvided: 12 })
  })
})

describe('sourceRows', () => {
  it('yıllık toplamdan aylık döküm uydurmaz', () => {
    expect(sourceRows({ kind: 'annual', kwh: 5500 })).toEqual([])
  })
})

describe('parseAnnualKwh', () => {
  it.each([
    ['5.500', 5500],
    ['5500 kWh', 5500],
    ['5,500', 5500],
    ['5.500,4', 5500],
    ['1.250.000', 1_250_000],
  ])('"%s" → %d', (raw, value) => {
    expect(parseAnnualKwh(raw)).toBe(value)
  })

  it.each(['', '0', '-1', 'abc', '2.000.000.000'])('"%s" geçersizdir', (raw) => {
    expect(parseAnnualKwh(raw)).toBeNull()
  })
})
