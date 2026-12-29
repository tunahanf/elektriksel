import { describe, expect, it } from 'vitest'
import { analyzeAnnual, analyzeUsage, type UsageRow } from './usage'
import { describeHistory } from './usageHistory'

const row = (label: string, kwh: number): UsageRow => ({ label, kwh })
const describeRows = (rows: UsageRow[]) => describeHistory(rows, analyzeUsage(rows, 'mesken'))
const year = (kwh: (i: number) => number) => Array.from({ length: 12 }, (_, i) => row(`M${i + 1}`, kwh(i)))

describe('describeHistory', () => {
  it('12 ayda toplamı, ortalamayı, en yüksek ve en düşük ayı özetler', () => {
    expect(describeRows(year((i) => 100 + i * 10))).toBe(
      'Son 12 ayda toplam 1.860 kWh, aylık ortalama 155 kWh elektrik kullandım. En yüksek aylık tüketimim 210 kWh (M12), en düşüğü 100 kWh (M1). Bu özet yalnızca bu dönemi kapsar.',
    )
  })

  it('eşit aylarda hepsini sayar', () => {
    const text = describeRows(year((i) => (i === 6 || i === 7 ? 300 : i === 0 ? 50 : 100)))
    expect(text).toContain('300 kWh (M7 ve M8)')
    expect(text).toContain('50 kWh (M1)')
  })

  it('bütün aylar aynıysa en yüksek ve en düşük ay uydurmaz', () => {
    const text = describeRows(year(() => 250))
    expect(text).toContain('Tüketimim her ay aynıydı.')
    expect(text).not.toContain('En yüksek')
  })

  it('eksik veride girilen ayların toplamını ve yıllık tahmini ayrı yazar', () => {
    const text = describeRows([row('Ocak', 300), row('Şubat', 200)])
    expect(text).toContain('Kaydı bulunan 2 ayda toplam 500 kWh')
    expect(text).toContain('yaklaşık 3.000 kWh')
  })

  it('tek ayda karşılaştırma yapmaz', () => {
    const text = describeRows([row('Ocak', 300)])
    expect(text).not.toContain('En yüksek')
    expect(text).not.toContain('her ay')
  })

  it('yalnızca yıllık toplam biliniyorsa ay adı vermez', () => {
    expect(describeHistory([], analyzeAnnual(5500, 'mesken'))).toBe(
      'Son 12 ayda toplam 5.500 kWh, aylık ortalama 458 kWh elektrik kullandım. Bu özet yalnızca bu dönemi kapsar.',
    )
  })
})
