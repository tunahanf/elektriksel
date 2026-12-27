import { SKTT_FACTOR, type SubscriberType } from '@/config/tariff'
import market from '@/data/market.json'

export interface MarketSnapshot {
  source: string
  fetchedAt: string
  ptfAnnualAvgTlMwh: number
  /** Yenilenebilir enerji destek (YEKDEM) birim maliyeti, aynı 12 ayın ortalaması. */
  supportAnnualAvgTlMwh: number
  monthly: readonly { month: string; ptfTlMwh: number; supportTlMwh: number; hours: number }[]
}

/**
 * Limit üstü tarifenin vergi hariç enerji bedeli, TL/kWh.
 * Bunun altındaki teklifler limit üstündeki tüketiciye kazandırır; dağıtım bedeli
 * tedarikçiye göre değişmediği için hesaba girmez.
 */
export function switchThreshold(ptfTlPerMwh: number, type: SubscriberType, supportTlPerMwh: number): number {
  for (const value of [ptfTlPerMwh, supportTlPerMwh]) {
    if (!Number.isFinite(value) || value < 0) throw new Error(`Geçersiz piyasa verisi: ${value}`)
  }
  return ((ptfTlPerMwh + supportTlPerMwh) / 1000) * SKTT_FACTOR[type]
}

export const MARKET: MarketSnapshot = market

/** Son 12 tamamlanmış ayın piyasa verisiyle geçiş eşiği, TL/kWh. */
export function currentThreshold(type: SubscriberType): number {
  return switchThreshold(MARKET.ptfAnnualAvgTlMwh, type, MARKET.supportAnnualAvgTlMwh)
}
