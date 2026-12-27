import { WARNING_RATIO } from '@/config/tariff'

export type DecisionKind = 'stay' | 'protect' | 'reduce' | 'collect'

export interface Decision {
  kind: DecisionKind
  /** Limite ulaşmaya kalan yıllık tüketim. */
  remainingKwh: number
  /** Limitin üstündeki yıllık tüketim. */
  excessKwh: number
  /** Gelecek takvim yılında limitin altında kalmak için ayda azaltılacak tüketim. */
  monthlyReductionKwh: number
}

/** Limiti en çok bu oranda aşanlar, azaltarak limitin altına dönebilir (tasarım tercihi). */
const REDUCIBLE_RATIO = 1.2
/** Eşiğe bu orandan yakın teklifler "fark çok küçük" sayılır. */
const CLOSE_RATIO = 0.03
const MAX_OFFER_TL_PER_KWH = 20

function kindFor(ratio: number): DecisionKind {
  if (ratio > REDUCIBLE_RATIO) return 'collect'
  if (ratio >= 1) return 'reduce'
  if (ratio >= WARNING_RATIO) return 'protect'
  return 'stay'
}

export function decideSwitch(annualKwh: number, limitKwh: number): Decision {
  const isOver = annualKwh >= limitKwh
  return {
    kind: kindFor(annualKwh / limitKwh),
    remainingKwh: isOver ? 0 : limitKwh - annualKwh,
    excessKwh: isOver ? annualKwh - limitKwh : 0,
    // Limite eşit tüketim de limit üstü sayıldığı için hedef, limitin 1 kWh altıdır.
    monthlyReductionKwh: isOver ? Math.ceil((annualKwh - (limitKwh - 1)) / 12) : 0,
  }
}

export interface OfferResult {
  kind: 'gain' | 'loss' | 'close'
  /** Yıllık fark, TL. Her zaman sıfır ya da pozitiftir; yönü `kind` söyler. */
  annualDiffTl: number
}

/** Limit üstündeki tüketici için teklifi geçiş eşiğiyle karşılaştırır (vergi hariç enerji bedeli). */
export function compareOffer(offerTlPerKwh: number, thresholdTlPerKwh: number, annualKwh: number): OfferResult {
  const diff = thresholdTlPerKwh - offerTlPerKwh
  const annualDiffTl = Math.round(Math.abs(diff) * annualKwh)
  if (Math.abs(diff) <= thresholdTlPerKwh * CLOSE_RATIO) return { kind: 'close', annualDiffTl }
  return { kind: diff > 0 ? 'gain' : 'loss', annualDiffTl }
}

/** Birim fiyat okur. Nokta da virgül de ondalık ayırıcıdır: "2.716" → 2,716 TL. */
export function parseOfferPrice(raw: string): number | null {
  const match = /^(\d+(?:[.,]\d+)?)\s*(?:TL(?:\s*\/\s*kWh)?|₺)?$/i.exec(raw.trim())
  if (!match) return null
  const value = Number(match[1].replace(',', '.'))
  return value > 0 && value <= MAX_OFFER_TL_PER_KWH ? value : null
}
