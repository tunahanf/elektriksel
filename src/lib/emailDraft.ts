import { SUBSCRIBER_LABELS, type SubscriberType } from '@/config/tariff'
import { formatKwh, formatPercent } from './format'
import type { Contact } from './quote'
import type { UsageAnalysis, UsageRow } from './usage'
import { describeHistory } from './usageHistory'

export interface QuoteEmailInput {
  province: string
  regionName: string
  subscriberType: SubscriberType
  incumbentName?: string
  rows: readonly UsageRow[]
  analysis: UsageAnalysis
  contact: Contact
}

type Cells = readonly [label: string, value: string]

export interface EmailTable {
  kind: 'table'
  title: string
  head?: Cells
  rows: readonly Cells[]
  total?: Cells
}

export type EmailBlock = { kind: 'text'; text: string } | EmailTable

/** Önizleme, tablolu kopya ve düz metin aynı bloklardan üretilir; içerikleri birbirinden ayrılmaz. */
export interface EmailDraft {
  subject: string
  blocks: readonly EmailBlock[]
  /** Tablo gösteremeyen yerler için düz metin. */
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

function monthlyTable(rows: readonly UsageRow[]): EmailTable {
  return {
    kind: 'table',
    title: 'Aylık Tüketim Dökümü',
    head: ['Ay', 'Tüketim'],
    rows: rows.map((r) => [r.label, formatKwh(r.kwh)] as const),
    total: ['Toplam', formatKwh(rows.reduce((sum, r) => sum + r.kwh, 0))],
  }
}

const text = (value: string): EmailBlock => ({ kind: 'text', text: value })

/** Tedarikçilere gönderilecek, kullanıcının verileriyle doldurulmuş teklif talebi e-postası. */
export function buildQuoteEmail(input: QuoteEmailInput): EmailDraft {
  const { province, regionName, subscriberType, incumbentName, rows, analysis: a, contact } = input
  const typeLabel = SUBSCRIBER_LABELS[subscriberType]

  const blocks: readonly EmailBlock[] = [
    text('Sayın Yetkili,'),
    text(`${province} ilinde ${typeLabel.toLocaleLowerCase('tr')} abonesi olarak ikili anlaşma kapsamında elektrik tedarik teklifi almak istiyorum.`),
    text(describeHistory(rows, a)),
    {
      kind: 'table',
      title: 'Abonelik ve Tüketim Bilgileri',
      rows: [
        ['Abone Tipi', typeLabel],
        ['Bölge', `${province} (${regionName} Bölgesi)`],
        ...(incumbentName ? [['Mevcut Tedarikçi', incumbentName] as const] : []),
        ['Yıllık Tüketim', `${formatKwh(a.annualKwh)} (${periodText(rows, a)})`],
        ['Aylık Ortalama', formatKwh(a.monthlyAvgKwh)],
        ['Limit Durumu', limitLine(a)],
      ],
    },
    ...(rows.length > 0 ? [monthlyTable(rows)] : []),
    text('Teklifinizde birim fiyatı (TL/kWh), sözleşme süresini, varsa tüketim taahhüdünü ve erken fesih koşullarını belirtmenizi rica ederim.'),
    ...(contact.note ? [text(`Ek Not: ${contact.note}`)] : []),
    text(`Telefon: ${formatPhone(contact.phone)}\nE-posta: ${contact.email}`),
    text(`Saygılarımla,\n${contact.fullName}`),
  ]

  return {
    subject: `Elektrik Tedarik Teklifi Talebi – ${province}, ${typeLabel}, Yıllık ${formatKwh(a.annualKwh)}`,
    blocks,
    body: blocks.map(plainBlock).join('\n\n'),
  }
}

function plainBlock(block: EmailBlock): string {
  if (block.kind === 'text') return block.text
  const rows = block.total ? [...block.rows, block.total] : block.rows
  return [block.title, ...rows.map(([label, value]) => `- ${label}: ${value}`)].join('\n')
}

const HTML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch])

const CELL = 'border:1px solid #d5dce8;padding:6px 12px'

function htmlRow([label, value]: Cells, tag: 'td' | 'th', background = ''): string {
  const style = `${CELL}${background && `;background:${background}`}`
  return `<tr><${tag} align="left" style="${style}">${escapeHtml(label)}</${tag}><${tag} align="left" style="${style}">${escapeHtml(value)}</${tag}></tr>`
}

function htmlBlock(block: EmailBlock): string {
  if (block.kind === 'text') return `<p>${escapeHtml(block.text).replaceAll('\n', '<br>')}</p>`
  const rows = [
    ...(block.head ? [htmlRow(block.head, 'th', '#e9f0f8')] : []),
    ...block.rows.map((row) => htmlRow(row, 'td')),
    ...(block.total ? [htmlRow(block.total, 'th', '#e9f0f8')] : []),
  ]
  return `<p><strong>${escapeHtml(block.title)}</strong></p><table cellspacing="0" cellpadding="0" style="border-collapse:collapse">${rows.join('')}</table>`
}

/** Gmail ve Outlook gibi uygulamalara tablo olarak yapışan sürüm. E-posta uygulamaları stil dosyası okumaz, stiller satır içindedir. */
export function emailHtml({ blocks }: EmailDraft): string {
  return `<div style="font-family:Arial,sans-serif;font-size:14px;color:#14284f">${blocks.map(htmlBlock).join('')}</div>`
}

/** Alıcısı boş, konu ve gövdesi dolu bir mailto bağlantısı (kullanıcının e-posta uygulamasında açılır). */
export function mailtoHref({ subject, body }: Pick<EmailDraft, 'subject' | 'body'>): string {
  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
