import { describe, expect, it } from 'vitest'
import { usageEntry } from './usageEntry'

const months = (n: number) => ({ kind: 'monthly' as const, rows: Array.from({ length: n }, (_, i) => ({ label: `M${i}`, kwh: 100 })) })

describe('usageEntry', () => {
  it('il ya da tüketim eksikse boştur', () => {
    expect(usageEntry(null, { kind: 'annual', kwh: 5000 })).toBe('empty')
    expect(usageEntry('İzmir', { kind: 'none' })).toBe('empty')
    expect(usageEntry('İzmir', months(0))).toBe('empty')
  })

  it('yıllık toplam ya da 12 ay girilince tamdır', () => {
    expect(usageEntry('İzmir', { kind: 'annual', kwh: 5000 })).toBe('full')
    expect(usageEntry('İzmir', months(12))).toBe('full')
  })

  it('bazı aylar eksikse yarımdır', () => {
    expect(usageEntry('İzmir', months(1))).toBe('partial')
    expect(usageEntry('İzmir', months(11))).toBe('partial')
  })
})
