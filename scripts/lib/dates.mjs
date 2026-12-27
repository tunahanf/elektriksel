// Türkiye saati (UTC+3, yaz saati yok) için tarih yardımcıları.

const TR_OFFSET_MS = 3 * 60 * 60 * 1000

/** Verilen andan itibaren Türkiye takvimindeki günün başlangıcı (YYYY-MM-DD). */
export function trDay(date = new Date(), addDays = 0) {
  const tr = new Date(date.getTime() + TR_OFFSET_MS + addDays * 86_400_000)
  return tr.toISOString().slice(0, 10)
}

/** EPİAŞ formatı: 2026-11-30T00:00:00+03:00 */
export function epiasDate(day, hour = 0) {
  return `${day}T${String(hour).padStart(2, '0')}:00:00+03:00`
}

/** Türkiye saatine göre şu anki saat (0–23). */
export function trHour(date = new Date()) {
  return new Date(date.getTime() + TR_OFFSET_MS).getUTCHours()
}
