import type { SubscriberType } from '@/config/tariff'
import { analyzeAnnual, analyzeUsage, parseNumber, type UsageAnalysis, type UsageRow } from './usage'

/** Tüketimin nereden geldiği. Son girilen, öncekinin yerine geçer. */
export type UsageSource =
  | { kind: 'none' }
  | { kind: 'monthly'; rows: readonly UsageRow[] }
  | { kind: 'annual'; kwh: number }

const MAX_ANNUAL_KWH = 1_000_000_000

export function sourceRows(source: UsageSource): readonly UsageRow[] {
  return source.kind === 'monthly' ? source.rows : []
}

export function analyzeSource(source: UsageSource, type: SubscriberType): UsageAnalysis | null {
  if (source.kind === 'annual') return analyzeAnnual(source.kwh, type)
  const rows = sourceRows(source)
  return rows.length > 0 ? analyzeUsage(rows, type) : null
}

/** Yıllık tüketimi okur. "5,500" gibi yazımlarda virgül binlik ayırıcı sayılır. */
export function parseAnnualKwh(raw: string): number | null {
  const text = raw.trim().replace(/\s*kwh$/i, '')
  const value = /^\d{1,3}(,\d{3})+$/.test(text) ? Number(text.replaceAll(',', '')) : parseNumber(text)
  if (value === null) return null
  const rounded = Math.round(value)
  return rounded > 0 && rounded <= MAX_ANNUAL_KWH ? rounded : null
}
