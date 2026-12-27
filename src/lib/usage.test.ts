import { describe, expect, it } from 'vitest'
import { analyzeUsage, parseNumber, parseUsageCsv } from './usage'

describe('parseNumber', () => {
  it('Türkçe ve İngilizce sayı biçimlerini okur', () => {
    expect(parseNumber('1.234,5')).toBe(1234.5)
    expect(parseNumber('1,234.5')).toBe(1234.5)
    expect(parseNumber('350,25')).toBe(350.25)
    expect(parseNumber('1.250')).toBe(1250)
    expect(parseNumber(' 412 kWh ')).toBe(412)
    expect(parseNumber('Ocak')).toBeNull()
    expect(parseNumber('')).toBeNull()
  })
})

describe('parseUsageCsv', () => {
  it('başlıklı noktalı virgüllü CSV okur', () => {
    const csv = 'Dönem;Tüketim (kWh)\n2025-01;420,5\n2025-02;380\n'
    expect(parseUsageCsv(csv)).toEqual([
      { label: '2025-01', kwh: 420.5 },
      { label: '2025-02', kwh: 380 },
    ])
  })

  it('virgüllü CSV ve son sayısal sütunu kullanır', () => {
    const csv = 'ay,endeks,kwh\nOcak,10234,300\nŞubat,10534,310'
    expect(parseUsageCsv(csv).map((r) => r.kwh)).toEqual([300, 310])
  })

  it('12 aydan fazlasında son 12 ayı tutar', () => {
    const csv = Array.from({ length: 15 }, (_, i) => `A${i + 1};${i + 1}`).join('\n')
    const rows = parseUsageCsv(csv)
    expect(rows).toHaveLength(12)
    expect(rows[0].label).toBe('A4')
  })

  it('geçersiz/negatif değerleri atlar, boş girdide boş döner', () => {
    expect(parseUsageCsv('a;-5\nb;abc\nc;10')).toEqual([{ label: 'c', kwh: 10 }])
    expect(parseUsageCsv('')).toEqual([])
  })
})

const months = (kwh: number, count = 12) => Array.from({ length: count }, (_, i) => ({ label: `${i}`, kwh }))

describe('analyzeUsage', () => {
  it.each([
    [200, 'mesken', 2_400, 'safe'],
    [212.5, 'mesken', 2_550, 'warning'],
    [250, 'mesken', 3_000, 'over'],
    [500, 'mesken', 6_000, 'over'],
    [1_000, 'ticarethane', 12_000, 'safe'],
    [1_250, 'ticarethane', 15_000, 'over'],
    [1_250, 'sanayi', 15_000, 'over'],
  ] as const)('ayda %d kWh, %s: yıllık %d kWh, durum %s', (kwh, type, annualKwh, status) => {
    expect(analyzeUsage(months(kwh), type)).toMatchObject({ annualKwh, status, isAnnualized: false })
  })

  it('eksik ayları yıllığa tamamlar', () => {
    expect(analyzeUsage(months(290, 6), 'mesken')).toMatchObject({ annualKwh: 3_480, isAnnualized: true, status: 'over' })
  })

  it('boş veride sıfır döner', () => {
    expect(analyzeUsage([], 'mesken')).toMatchObject({ annualKwh: 0, status: 'safe' })
  })
})
