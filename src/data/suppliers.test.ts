import { describe, expect, it } from 'vitest'
import { ALL_PROVINCES, findRegionByProvince } from './regions'
import { SUPPLIERS, getAlternativeSuppliers, getIncumbentSuppliers, supplierLocation } from './suppliers'

describe('SUPPLIERS (görevli tedarik şirketleri)', () => {
  it('e-Devlet listesindeki 21 şirketi içerir', () => {
    expect(SUPPLIERS).toHaveLength(21)
    expect(new Set(SUPPLIERS.map((s) => s.id)).size).toBe(21)
  })

  it('il adları geçerlidir (yazım hatası yok)', () => {
    for (const s of SUPPLIERS) for (const p of s.provinces) expect(ALL_PROVINCES).toContain(p)
  })

  it('her ilin tam bir görevli şirketi vardır; İstanbul iki yakaya bölünür', () => {
    for (const province of ALL_PROVINCES) {
      const count = getIncumbentSuppliers(province).length
      expect(count, province).toBe(province === 'İstanbul' ? 2 : 1)
    }
  })

  it('dağıtım şirketi adı değil, perakende satış şirketi adı kullanılır', () => {
    for (const s of SUPPLIERS) expect(s.legalName).toMatch(/Perakende/)
    expect(SUPPLIERS.map((s) => s.name)).not.toContain('GDZ Elektrik')
  })
})

describe('getIncumbentSuppliers / getAlternativeSuppliers', () => {
  it('İzmir için görevli şirket Gediz Elektrik Perakende', () => {
    expect(getIncumbentSuppliers('İzmir').map((s) => s.name)).toEqual(['Gediz Elektrik Perakende'])
  })

  it('görevli dışındaki tüm şirketler alternatiftir; bölgedekiler ayrı gruplanır', () => {
    for (const province of ALL_PROVINCES) {
      const region = findRegionByProvince(province)!
      const { nearby, others } = getAlternativeSuppliers(region.id, province)
      const incumbentIds = getIncumbentSuppliers(province).map((s) => s.id)
      const all = [...nearby, ...others]
      expect(all.length, province).toBe(SUPPLIERS.length - incumbentIds.length)
      expect(all.some((s) => incumbentIds.includes(s.id)), province).toBe(false)
      expect(nearby.length, province).toBeGreaterThan(0)
    }
  })

  it('İzmir: bölgedekiler Aydem ve Osmangazi, diğer 18 şirket ayrı grupta', () => {
    const { nearby, others } = getAlternativeSuppliers('ege', 'İzmir')
    expect(nearby.map((s) => s.name)).toEqual(['Aydem Elektrik Perakende', 'Osmangazi Elektrik Perakende'])
    expect(others).toHaveLength(18)
  })
})

describe('supplierLocation', () => {
  const byId = (id: string) => SUPPLIERS.find((s) => s.id === id)!

  it('tek bölgeli şirket: iller ve bölge', () => {
    expect(supplierLocation(byId('gediz'))).toBe('İzmir, Manisa · Ege Bölgesi')
  })

  it('birden fazla bölgeye yayılan şirket: bölgeler sırayla ve tekrarsız', () => {
    expect(supplierLocation(byId('enerjisa-baskent'))).toBe(
      'Ankara, Bartın, Çankırı, Karabük, Kastamonu, Kırıkkale, Zonguldak · İç Anadolu ve Karadeniz Bölgeleri',
    )
  })

  it('İstanbul şirketlerinde yakayı da belirtir', () => {
    expect(supplierLocation(byId('ck-bogazici'))).toBe('İstanbul (Avrupa Yakası) · Marmara Bölgesi')
  })
})
