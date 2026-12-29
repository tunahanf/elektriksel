import { SUBSCRIBER_LABELS, type SubscriberType } from '@/config/tariff'
import { parseAnnualKwh } from './usageSource'

export type Page = 'landing' | 'calculator'

export interface Prefill {
  subscriberType: SubscriberType
  kwh: number
}

const CALCULATOR_PATH = '/hesapla'

export function pageFor(pathname: string): Page {
  return pathname.replace(/\/+$/, '') === CALCULATOR_PATH ? 'calculator' : 'landing'
}

/** Tüketim adresin # kısmında taşınır: tarayıcı bu kısmı sunucuya göndermez. */
export function calculatorHref(type: SubscriberType, kwh: number | null): string {
  return kwh === null ? CALCULATOR_PATH : `${CALCULATOR_PATH}#tur=${type}&tuketim=${kwh}`
}

const isSubscriberType = (value: string | null): value is SubscriberType => value !== null && Object.hasOwn(SUBSCRIBER_LABELS, value)

export function readPrefill(hash: string): Prefill | null {
  const params = new URLSearchParams(hash.replace(/^#/, ''))
  const subscriberType = params.get('tur')
  const kwh = parseAnnualKwh(params.get('tuketim') ?? '')
  return isSubscriberType(subscriberType) && kwh !== null ? { subscriberType, kwh } : null
}
