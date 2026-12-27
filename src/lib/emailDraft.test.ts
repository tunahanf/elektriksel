import { describe, expect, it } from 'vitest'
import { analyzeUsage } from './usage'
import { analyzeSource } from './usageSource'
import { buildQuoteEmail, mailtoHref, type QuoteEmailInput } from './emailDraft'

const rows = [520, 470, 360, 280, 260, 390, 560, 590, 410, 290, 340, 480].map((kwh, i) => ({ label: `M${i + 1}`, kwh }))

const base: QuoteEmailInput = {
  province: 'İzmir',
  regionName: 'Ege',
  subscriberType: 'mesken',
  incumbentName: 'GDZ Elektrik',
  rows,
  analysis: analyzeUsage(rows, 'mesken'),
  contact: { fullName: 'Ayşe Yılmaz', phone: '05321234567', email: 'ayse@example.com', note: '', consent: true },
}

describe('buildQuoteEmail', () => {
  const { subject, body } = buildQuoteEmail(base)

  it('konuda il, abone tipi ve yıllık tüketim yer alır', () => {
    expect(subject).toBe('Elektrik Tedarik Teklifi Talebi – İzmir, Mesken (Konut), Yıllık 4.950 kWh')
  })

  it('gövdede tüketim, limit durumu ve aylık döküm yer alır', () => {
    expect(body).toMatch(/^Sayın Yetkili,/)
    expect(body).toContain('Yıllık tüketim: 4.950 kWh (son 12 ay)')
    expect(body).toContain('Aylık ortalama: 413 kWh')
    expect(body).toContain('3.000 kWh olan yıllık limiti 1.950 kWh aşıyor (%165)')
    expect(body).toContain('M1: 520 kWh')
    expect(body).toContain('Mevcut tedarikçi: GDZ Elektrik')
  })

  it('iletişim bilgileri ve imza yer alır; boş not eklenmez', () => {
    expect(body).toContain('Telefon: 0532 123 45 67')
    expect(body).toContain('E-posta: ayse@example.com')
    expect(body.trimEnd()).toMatch(/Saygılarımla,\nAyşe Yılmaz$/)
    expect(body).not.toContain('Ek not')
  })

  it('not varsa ekler', () => {
    const r = buildQuoteEmail({ ...base, contact: { ...base.contact, note: 'Sabah aranmak isterim.' } })
    expect(r.body).toContain('Ek not: Sabah aranmak isterim.')
  })

  it('eksik veride yıllığa tamamlandığını belirtir', () => {
    const six = rows.slice(0, 6)
    const r = buildQuoteEmail({ ...base, rows: six, analysis: analyzeUsage(six, 'mesken') })
    expect(r.body).toContain('(6 aylık veriden yıllığa tamamlandı)')
  })

  it('yalnızca yıllık toplam biliniyorsa aylık döküm eklemez', () => {
    const analysis = analyzeSource({ kind: 'annual', kwh: 5500 }, 'mesken')!
    const r = buildQuoteEmail({ ...base, rows: [], analysis })
    expect(r.body).not.toContain('Aylık tüketim dökümü')
    expect(r.body).toContain('Yıllık tüketim: 5.500 kWh (yıllık toplam olarak bildirildi)')
  })

  it('limit altındaysa aşım yazmaz', () => {
    const low = rows.map((r) => ({ ...r, kwh: 100 }))
    const r = buildQuoteEmail({ ...base, rows: low, analysis: analyzeUsage(low, 'mesken') })
    expect(r.body).toContain('Limit durumu: 3.000 kWh olan yıllık limitin %40 seviyesinde')
  })

  it('tam limitteyse aşım miktarı yerine limite ulaştığını yazar', () => {
    const exact = rows.map((r) => ({ ...r, kwh: 250 }))
    const r = buildQuoteEmail({ ...base, rows: exact, analysis: analyzeUsage(exact, 'mesken') })
    expect(r.body).toContain('Limit durumu: 3.000 kWh olan yıllık limite ulaştı')
    expect(r.body).not.toContain('aşıyor')
  })

  it('mevcut tedarikçi bilinmiyorsa satırı atlar', () => {
    expect(buildQuoteEmail({ ...base, incumbentName: undefined }).body).not.toContain('Mevcut tedarikçi')
  })
})

describe('mailtoHref', () => {
  it('konu ve gövdeyi kodlar, alıcıyı boş bırakır', () => {
    const href = mailtoHref({ subject: 'A & B', body: 'Satır 1\nSatır 2' })
    expect(href).toBe('mailto:?subject=A%20%26%20B&body=Sat%C4%B1r%201%0ASat%C4%B1r%202')
  })
})
