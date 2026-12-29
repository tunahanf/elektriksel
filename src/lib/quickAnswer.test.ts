import { describe, expect, it } from 'vitest'
import { quickAnswer } from './quickAnswer'

describe('quickAnswer', () => {
  it('boş girişte cevap vermez', () => {
    expect(quickAnswer('  ', 'mesken')).toEqual({ kind: 'empty' })
  })

  it.each(['abc', '0', '-5'])('geçersiz girişi bildirir: %s', (raw) => {
    expect(quickAnswer(raw, 'mesken')).toEqual({ kind: 'invalid' })
  })

  it('limitin altındaki eve kalmasını söyler', () => {
    const answer = quickAnswer('2.400', 'mesken')
    expect(answer).toMatchObject({ kind: 'answer', kwh: 2400, limitKwh: 3000, decision: 'stay', title: 'Hayır, Yerinizde Kalın' })
    expect(answer).toHaveProperty('summary', expect.stringContaining('600 kWh'))
  })

  it('limite tam eşit tüketimde sıfır aşım yazmaz', () => {
    expect(quickAnswer('3000', 'mesken')).toMatchObject({ decision: 'reduce', summary: 'Yıllık limite ulaştınız.' })
  })

  it('limiti çok aşan işyerine teklif toplamasını söyler', () => {
    const answer = quickAnswer('28.000', 'ticarethane')
    expect(answer).toMatchObject({ decision: 'collect', limitKwh: 15_000 })
    expect(answer).toHaveProperty('summary', expect.stringContaining('13.000 kWh'))
  })
})
