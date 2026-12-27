import { SKTT_LIMIT_KWH, WARNING_RATIO, type SubscriberType } from '@/config/tariff'

export interface UsageRow {
  label: string
  kwh: number
}

export type UsageStatus = 'safe' | 'warning' | 'over'

export interface UsageAnalysis {
  annualKwh: number
  monthlyAvgKwh: number
  limitKwh: number
  limitRatio: number
  status: UsageStatus
  isAnnualized: boolean
  monthsProvided: number
}

const MONTHS_IN_YEAR = 12
const MAX_MONTHLY_KWH = 10_000_000

/** "1.234,5", "1,234.5", "350,25", "412 kWh" gibi değerleri sayıya çevirir. */
export function parseNumber(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.,-]/g, '')
  if (!/\d/.test(cleaned)) return null

  const lastComma = cleaned.lastIndexOf(',')
  const lastDot = cleaned.lastIndexOf('.')
  let normalized: string
  if (lastComma > -1 && lastDot > -1) {
    const decimalSep = lastComma > lastDot ? ',' : '.'
    const thousandSep = decimalSep === ',' ? '.' : ','
    normalized = cleaned.split(thousandSep).join('').replace(decimalSep, '.')
  } else if (lastComma > -1) {
    normalized = cleaned.replace(',', '.')
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(cleaned)) {
    normalized = cleaned.split('.').join('')
  } else {
    normalized = cleaned
  }

  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}

function splitLine(line: string): string[] {
  const delimiter = line.includes(';') ? ';' : line.includes('\t') ? '\t' : ','
  return line.split(delimiter).map((cell) => cell.trim().replace(/^"|"$/g, ''))
}

function parseRow(line: string): UsageRow | null {
  const cells = splitLine(line)
  const numeric = cells.map(parseNumber)
  const lastIndex = numeric.findLastIndex((n) => n !== null)
  if (lastIndex === -1) return null

  const kwh = numeric[lastIndex] as number
  if (kwh < 0 || kwh > MAX_MONTHLY_KWH) return null

  const label = lastIndex > 0 ? cells[0] : ''
  return { label, kwh }
}

/** Fatura/sayaç dökümünden (CSV) aylık tüketim satırlarını çıkarır; son 12 ayı döndürür. */
export function parseUsageCsv(text: string): UsageRow[] {
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map(parseRow)
    .filter((row): row is UsageRow => row !== null)
    .map((row, i) => (row.label ? row : { ...row, label: `${i + 1}. ay` }))

  return rows.slice(-MONTHS_IN_YEAR)
}

function statusFor(ratio: number): UsageStatus {
  if (ratio >= 1) return 'over'
  if (ratio >= WARNING_RATIO) return 'warning'
  return 'safe'
}

/** Yalnızca yıllık toplam bilindiğinde analiz. */
export function analyzeAnnual(annualKwh: number, type: SubscriberType): UsageAnalysis {
  const limitKwh = SKTT_LIMIT_KWH[type]
  const limitRatio = annualKwh / limitKwh
  return {
    annualKwh,
    monthlyAvgKwh: Math.round(annualKwh / MONTHS_IN_YEAR),
    limitKwh,
    limitRatio,
    status: statusFor(limitRatio),
    isAnnualized: false,
    monthsProvided: 0,
  }
}

export function analyzeUsage(rows: readonly UsageRow[], type: SubscriberType): UsageAnalysis {
  const monthsProvided = rows.length
  const total = rows.reduce((sum, r) => sum + r.kwh, 0)
  const isAnnualized = monthsProvided > 0 && monthsProvided < MONTHS_IN_YEAR
  const annualKwh = Math.round(isAnnualized ? (total / monthsProvided) * MONTHS_IN_YEAR : total)
  return { ...analyzeAnnual(annualKwh, type), isAnnualized, monthsProvided }
}
