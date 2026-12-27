const TR_MAP: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }

/** Türkçe metni aramaya uygun hale getirir: "İZMİR" → "izmir", "Çanakkale" → "canakkale". */
export function normalizeTr(text: string): string {
  return text
    .trim()
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (ch) => TR_MAP[ch])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

/** Aranan metin, değerin içinde (Türkçe harf ve büyük/küçük harf farkı gözetmeden) geçiyor mu? */
export function matchesTr(value: string, query: string): boolean {
  return normalizeTr(value).includes(normalizeTr(query))
}

/** Eşleşenleri döndürür; aranan metinle başlayanlar önce gelir. Boş aramada listeyi aynen döndürür. */
export function searchTr<T extends string>(items: readonly T[], query: string): readonly T[] {
  const q = normalizeTr(query)
  if (!q) return items
  const starts: T[] = []
  const contains: T[] = []
  for (const item of items) {
    const n = normalizeTr(item)
    if (n.startsWith(q)) starts.push(item)
    else if (n.includes(q)) contains.push(item)
  }
  return [...starts, ...contains]
}
