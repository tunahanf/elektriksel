import { formatKwh } from './format'
import type { UsageAnalysis, UsageRow } from './usage'

const list = new Intl.ListFormat('tr', { type: 'conjunction' })

function monthsWith(rows: readonly UsageRow[], kwh: number): string {
  return list.format(rows.filter((r) => r.kwh === kwh).map((r) => r.label))
}

function extremes(rows: readonly UsageRow[]): string[] {
  if (rows.length < 2) return []
  const values = rows.map((r) => r.kwh)
  const max = Math.max(...values)
  const min = Math.min(...values)
  if (max === min) return ['Tüketimim her ay aynıydı.']
  return [`En yüksek aylık tüketimim ${formatKwh(max)} (${monthsWith(rows, max)}), en düşüğü ${formatKwh(min)} (${monthsWith(rows, min)}).`]
}

/** Tüketim geçmişinin e-postaya yazılan kısa özeti. Yalnızca girilen dönemi anlatır, eski yıllar hakkında bir şey söylemez. */
export function describeHistory(rows: readonly UsageRow[], analysis: UsageAnalysis): string {
  const total = rows.reduce((sum, r) => sum + r.kwh, 0)
  const opening = analysis.isAnnualized
    ? `Kaydı bulunan ${rows.length} ayda toplam ${formatKwh(total)} elektrik kullandım, bu da yılda yaklaşık ${formatKwh(analysis.annualKwh)} eder.`
    : `Son 12 ayda toplam ${formatKwh(analysis.annualKwh)}, aylık ortalama ${formatKwh(analysis.monthlyAvgKwh)} elektrik kullandım.`
  return [opening, ...extremes(rows), 'Bu özet yalnızca bu dönemi kapsar.'].join(' ')
}
