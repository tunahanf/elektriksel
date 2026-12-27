import { describe, expect, it } from 'vitest'
import { compareOffer, decideSwitch, parseOfferPrice } from './decision'

describe('decideSwitch', () => {
  it.each([
    [0, 3000, 'stay'],
    [2549, 3000, 'stay'],
    [2550, 3000, 'protect'],
    [2999, 3000, 'protect'],
    [3000, 3000, 'reduce'],
    [3600, 3000, 'reduce'],
    [3601, 3000, 'collect'],
    [18_000, 15_000, 'reduce'],
    [18_001, 15_000, 'collect'],
  ] as const)('%d kWh, limit %d → %s', (annual, limit, kind) => {
    expect(decideSwitch(annual, limit).kind).toBe(kind)
  })

  it('limit altında kalan payı verir', () => {
    expect(decideSwitch(2700, 3000)).toEqual({ kind: 'protect', remainingKwh: 300, excessKwh: 0, monthlyReductionKwh: 0 })
  })

  it('limit üstünde aşımı ve aylık azaltmayı verir', () => {
    expect(decideSwitch(3600, 3000)).toEqual({ kind: 'reduce', remainingKwh: 0, excessKwh: 600, monthlyReductionKwh: 51 })
  })
})

describe('compareOffer', () => {
  it('eşiğin altındaki teklif kazandırır', () => {
    expect(compareOffer(2.5, 3, 4000)).toEqual({ kind: 'gain', annualDiffTl: 2000 })
  })

  it('eşiğin üstündeki teklif kaybettirir', () => {
    expect(compareOffer(3.5, 3, 4000)).toEqual({ kind: 'loss', annualDiffTl: 2000 })
  })

  it('eşiğe yüzde 3 ve daha yakın teklifi çok küçük fark sayar', () => {
    expect(compareOffer(3, 3, 4000).kind).toBe('close')
    expect(compareOffer(2.95, 3, 4000).kind).toBe('close')
    expect(compareOffer(3.05, 3, 4000).kind).toBe('close')
  })
})

describe('parseOfferPrice', () => {
  it.each([
    ['2,50', 2.5],
    ['2.716', 2.716],
    ['2,716', 2.716],
    [' 2,5 TL ', 2.5],
    ['20', 20],
  ])('"%s" → %d', (raw, value) => {
    expect(parseOfferPrice(raw)).toBe(value)
  })

  it.each(['', 'abc', '0', '-2', '20,01', '1.2.3'])('"%s" geçersizdir', (raw) => {
    expect(parseOfferPrice(raw)).toBeNull()
  })
})
