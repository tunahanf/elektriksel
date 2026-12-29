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

interface LinkInfo {
  /** Bağlantıda yazan adres (tarayıcının tamamladığı değil). */
  href: string
  target: string
  download: string
}

type ClickInfo = Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'defaultPrevented'>

/** Tıklama sitenin iki sayfasından birini açıyorsa adresini, tarayıcıya bırakılması gerekiyorsa null döndürür. */
export function inAppTarget(click: ClickInfo, { href, target, download }: LinkInfo): string | null {
  if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.shiftKey || click.altKey) return null
  if ((target && target !== '_self') || download) return null
  const path = href.split('#')[0]
  return path === '/' || path === CALCULATOR_PATH ? href : null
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
