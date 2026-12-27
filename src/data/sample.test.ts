import { describe, expect, it } from 'vitest'
import { analyzeUsage } from '@/lib/usage'
import { SCENARIOS } from './sample'

describe('SCENARIOS', () => {
  it('her abone tipi için limit altı, limite yakın ve limit aşan birer senaryo içerir', () => {
    for (const type of ['mesken', 'ticarethane', 'sanayi'] as const) {
      const statuses = SCENARIOS.filter((s) => s.subscriberType === type).map((s) => s.expectedStatus)
      expect(statuses.sort()).toEqual(['over', 'safe', 'warning'])
    }
  })

  it.each(SCENARIOS)('$label: analiz vaat edilen durumu verir', (s) => {
    expect(s.rows).toHaveLength(12)
    expect(analyzeUsage(s.rows, s.subscriberType).status).toBe(s.expectedStatus)
  })

  it.each(SCENARIOS)('$label: aylık toplam yıllık hedefi tam tutar', (s) => {
    const total = s.rows.reduce((sum, r) => sum + r.kwh, 0)
    expect(total % 100).toBe(0)
  })

  it('senaryo kimlikleri benzersizdir', () => {
    expect(new Set(SCENARIOS.map((s) => s.id)).size).toBe(SCENARIOS.length)
  })
})
