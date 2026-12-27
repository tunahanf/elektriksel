// Piyasa verisini özetleyen saf fonksiyonlar (ağ erişimi yok).

export const MONTHS = 12

const round = (n) => Math.round(n * 100) / 100
const isoDay = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10)

/** İçinde bulunulan ay hariç, son `count` tamamlanmış ay (eskiden yeniye). */
export function completedMonths(today, count) {
  const [y, m] = today.split('-').map(Number)
  return Array.from({ length: count }, (_, i) => {
    const offset = m - 1 - count + i
    const start = isoDay(y, offset, 1)
    return { month: start.slice(0, 7), start, end: isoDay(y, offset + 1, 0) }
  })
}

/** Destek maliyeti her ay yeniden yayımlanır; ay başına en yeni sürümü döndürür (Map: "2026-11" → TL/MWh). */
export function latestSupportCosts(items) {
  const newestFirst = items
    .filter((i) => typeof i.supplierUnitCost === 'number')
    .toSorted((a, b) => String(b.version).localeCompare(String(a.version)))
  const costs = new Map()
  for (const i of newestFirst) {
    const month = String(i.period).slice(0, 7)
    if (!costs.has(month)) costs.set(month, i.supplierUnitCost)
  }
  return costs
}

/** İki verinin de bulunduğu son 12 ayın saatle ağırlıklı ortalamaları. */
export function summarizeMarket(months) {
  const monthly = months.filter((m) => Number.isFinite(m.ptfTlMwh) && Number.isFinite(m.supportTlMwh)).slice(-MONTHS)
  if (monthly.length < MONTHS) throw new Error(`En az ${MONTHS} ayın verisi gerekli, ${monthly.length} ay bulundu.`)
  const hours = monthly.reduce((s, m) => s + m.hours, 0)
  const average = (key) => round(monthly.reduce((s, m) => s + m[key] * m.hours, 0) / hours)
  return { ptfAnnualAvgTlMwh: average('ptfTlMwh'), supportAnnualAvgTlMwh: average('supportTlMwh'), monthly }
}
