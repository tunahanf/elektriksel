import { describe, expect, it } from 'vitest'
import { cablePath } from './cablePath'

describe('cablePath', () => {
  it('tek noktadan yol çizmez', () => {
    expect(cablePath([{ x: 0, y: 0 }], 10)).toBe('')
  })

  it('iki noktayı düz bağlar', () => {
    expect(cablePath([{ x: 0, y: 0 }, { x: 0, y: 50 }], 10)).toBe('M0 0 L0 50')
  })

  it('köşeyi verilen yarıçapla yuvarlar', () => {
    expect(cablePath([{ x: 0, y: 0 }, { x: 0, y: 100 }, { x: 100, y: 100 }], 20)).toBe('M0 0 L0 80 Q0 100 20 100 L100 100')
  })

  it('kısa parçada yarıçapı parçanın yarısına indirir', () => {
    expect(cablePath([{ x: 0, y: 0 }, { x: 0, y: 20 }, { x: 100, y: 20 }], 40)).toBe('M0 0 L0 10 Q0 20 10 20 L100 20')
  })
})
