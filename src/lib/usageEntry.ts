import { sourceRows, type UsageSource } from './usageSource'

/** Birinci adımın doluluğu. Yarım: cevap verilebilir ama kullanıcı ayları girmeye devam ediyor olabilir. */
export type UsageEntry = 'empty' | 'partial' | 'full'

const MONTHS_IN_YEAR = 12

export function usageEntry(province: string | null, source: UsageSource): UsageEntry {
  if (!province) return 'empty'
  if (source.kind === 'annual') return 'full'
  const { length } = sourceRows(source)
  if (length === 0) return 'empty'
  return length >= MONTHS_IN_YEAR ? 'full' : 'partial'
}
