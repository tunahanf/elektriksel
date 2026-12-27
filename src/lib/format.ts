const tr = new Intl.NumberFormat('tr-TR')
const tl = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })

export const formatKwh = (n: number) => `${tr.format(Math.round(n))} kWh`
export const formatTl = (n: number) => tl.format(n)
/** 1'in altındaki oran yuvarlanıp %100 görünmez; limite ulaşılmış izlenimi vermesin. */
export const formatPercent = (ratio: number) => `%${ratio < 1 ? Math.min(99, Math.round(ratio * 100)) : Math.round(ratio * 100)}`

const unit = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
/** Birim fiyat: "3,45 TL/kWh" (withUnit=false → "3,45") */
export const formatUnitPrice = (tlPerKwh: number, withUnit = true) => (withUnit ? `${unit.format(tlPerKwh)} TL/kWh` : unit.format(tlPerKwh))
