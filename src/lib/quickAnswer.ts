import { SKTT_LIMIT_KWH, type SubscriberType } from '@/config/tariff'
import { decisionCopy } from '@/data/decisionCopy'
import { decideSwitch, type DecisionKind } from './decision'
import { formatKwh } from './format'
import { currentThreshold } from './pricing'
import { parseAnnualKwh } from './usageSource'

export type QuickAnswer =
  | { kind: 'empty' }
  | { kind: 'invalid' }
  | { kind: 'answer'; kwh: number; limitKwh: number; ratio: number; decision: DecisionKind; title: string; summary: string }

/** Tanıtım sayfasındaki kısa cevap. Karar, hesaplama sayfasıyla aynı kurallardan gelir. */
export function quickAnswer(raw: string, type: SubscriberType): QuickAnswer {
  if (raw.trim() === '') return { kind: 'empty' }
  const kwh = parseAnnualKwh(raw)
  if (kwh === null) return { kind: 'invalid' }

  const limitKwh = SKTT_LIMIT_KWH[type]
  const decision = decideSwitch(kwh, limitKwh)
  return {
    kind: 'answer',
    kwh,
    limitKwh,
    ratio: kwh / limitKwh,
    decision: decision.kind,
    title: decisionCopy(decision, currentThreshold(type)).title,
    summary: summaryFor(decision.remainingKwh, decision.excessKwh),
  }
}

function summaryFor(remainingKwh: number, excessKwh: number): string {
  if (remainingKwh > 0) return `Yıllık limitin ${formatKwh(remainingKwh)} altındasınız.`
  if (excessKwh > 0) return `Yıllık limiti ${formatKwh(excessKwh)} aşıyorsunuz.`
  return 'Yıllık limite ulaştınız.'
}
