import { describe, expect, it } from 'vitest'
import { decideSwitch } from '@/lib/decision'
import { decisionCopy } from './decisionCopy'

const copy = (annual: number) => decisionCopy(decideSwitch(annual, 3000), 2.7164)

describe('decisionCopy', () => {
  it.each([
    [1800, 'Hayır, Yerinizde Kalın'],
    [2700, 'Önce Tüketiminizi Koruyun'],
    [3600, 'Tüketiminizi Azaltın, Bu Arada Teklif Toplayın'],
    [5500, 'Evet, Teklif Toplayın'],
  ])('%d kWh için başlık: %s', (annual, title) => {
    expect(copy(annual).title).toBe(title)
  })

  it('limite yakınken kalan miktarı söyler', () => {
    expect(copy(2700).reason).toContain('300 kWh')
  })

  it('limiti az aşınca aylık azaltmayı ve limitin değişebileceğini söyler', () => {
    expect(copy(3600).reason).toContain('51 kWh')
    expect(copy(3600).reason).toContain('gelecek yılın limiti değişebilir')
  })

  it('tam limitteyken aştığını söylemez', () => {
    expect(copy(3000).reason).toMatch(/^Yıllık limite ulaştınız\./)
    expect(copy(3600).reason).toMatch(/^Limiti 600 kWh aşıyorsunuz\./)
  })

  it('limiti çok aşınca yaklaşık eşiği söyler', () => {
    expect(copy(5500).reason).toContain('yaklaşık 2,72 TL')
  })

  it('eksik aylardan tamamlanan sonucun tahmin olduğunu en başta söyler', () => {
    const { reason } = decisionCopy(decideSwitch(4800, 3000), 2.7164, 1)
    expect(reason).toMatch(/^Bu cevap, 1 aylık verinizden yıllığa tamamlanan bir tahmine dayanıyor\. /)
    expect(copy(4800).reason).not.toContain('tahmin')
  })

  it('kısaltma kullanmaz', () => {
    for (const annual of [1800, 2700, 3600, 5500]) expect(copy(annual).reason).not.toMatch(/SKTT|PTF|YEKDEM|EPDK/)
  })
})
