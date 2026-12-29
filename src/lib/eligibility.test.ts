import { describe, expect, it } from 'vitest'
import { FREE_CONSUMER_LIMIT_KWH, SKTT_LIMIT_KWH } from '@/config/tariff'
import { canChooseSupplier } from './eligibility'

describe('canChooseSupplier', () => {
  it.each([
    [0, false],
    [299, false],
    [300, false],
    [301, true],
    [500, true],
    [28_000, true],
  ])('yıllık %d kWh → %s', (annualKwh, expected) => {
    expect(canChooseSupplier(annualKwh)).toBe(expected)
  })

  it('destekli tarife limitinden ayrıdır: arada kalan tüketici tedarikçi seçebilir', () => {
    expect(FREE_CONSUMER_LIMIT_KWH).toBeLessThan(SKTT_LIMIT_KWH.mesken)
    expect(canChooseSupplier(SKTT_LIMIT_KWH.mesken - 1)).toBe(true)
  })
})
