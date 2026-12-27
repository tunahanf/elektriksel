import { SUBSCRIBER_LABELS, type SubscriberType } from '@/config/tariff'
import { formatKwh, formatPercent } from './format'
import type { Contact } from './quote'
import type { UsageAnalysis, UsageRow } from './usage'

export interface QuoteEmailInput {
  province: string
  regionName: string
  subscriberType: SubscriberType
  incumbentName?: string
  rows: readonly UsageRow[]
  analysis: UsageAnalysis
  contact: Contact
}

export interface EmailDraft {
  subject: string
  body: string
}

/** "05321234567" / "+905321234567" → "0532 123 45 67" */
function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^90/, '').replace(/^0/, '')
  if (digits.length !== 10) return phone
  return `0${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8)}`
}

function limitLine(a: UsageAnalysis): string {
  const limit = `${formatKwh(a.limitKwh)} olan yıllık limit`
  if (a.annualKwh === a.limitKwh) return `${limit}e ulaştı`
  if (a.status === 'over') return `${limit}i ${formatKwh(a.annualKwh - a.limitKwh)} aşıyor (${formatPercent(a.limitRatio)})`
  return `${limit}in ${formatPercent(a.limitRatio)} seviyesinde`
}

function periodText(rows: readonly UsageRow[], a: UsageAnalysis): string {
  if (rows.length === 0) return 'yıllık toplam olarak bildirildi'
  return a.isAnnualized ? `${a.monthsProvided} aylık veriden yıllığa tamamlandı` : 'son 12 ay'
}

/** Tedarikçilere gönderilecek, kullanıcının verileriyle doldurulmuş teklif talebi e-postası. */
export function buildQuoteEmail(input: QuoteEmailInput): EmailDraft {
  const { province, regionName, subscriberType, incumbentName, rows, analysis: a, contact } = input
  const typeLabel = SUBSCRIBER_LABELS[subscriberType]
  const period = periodText(rows, a)

  const subject = `Elektrik Tedarik Teklifi Talebi – ${province}, ${typeLabel}, Yıllık ${formatKwh(a.annualKwh)}`

  const lines = [
    'Sayın Yetkili,',
    '',
    `${province} ilinde ${typeLabel.toLocaleLowerCase('tr')} abonesi olarak ikili anlaşma kapsamında elektrik tedarik teklifi almak istiyorum. Tüketim bilgilerim aşağıdadır.`,
    '',
    'Abonelik ve tüketim bilgileri',
    `- Abone tipi: ${typeLabel}`,
    `- Bölge: ${province} (${regionName} Bölgesi)`,
    ...(incumbentName ? [`- Mevcut tedarikçi: ${incumbentName}`] : []),
    `- Yıllık tüketim: ${formatKwh(a.annualKwh)} (${period})`,
    `- Aylık ortalama: ${formatKwh(a.monthlyAvgKwh)}`,
    `- Limit durumu: ${limitLine(a)}`,
    '',
    ...(rows.length > 0 ? ['Aylık tüketim dökümü', ...rows.map((r) => `- ${r.label}: ${formatKwh(r.kwh)}`), ''] : []),
    'Teklifinizde birim fiyatı (TL/kWh), sözleşme süresini, varsa tüketim taahhüdünü ve erken fesih koşullarını belirtmenizi rica ederim.',
    ...(contact.note ? ['', `Ek not: ${contact.note}`] : []),
    '',
    'İletişim bilgilerim',
    `- Ad Soyad: ${contact.fullName}`,
    `- Telefon: ${formatPhone(contact.phone)}`,
    `- E-posta: ${contact.email}`,
    '',
    'Saygılarımla,',
    contact.fullName,
  ]

  return { subject, body: lines.join('\n') }
}

/** Alıcısı boş, konu ve gövdesi dolu bir mailto bağlantısı (kullanıcının e-posta uygulamasında açılır). */
export function mailtoHref({ subject, body }: EmailDraft): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
