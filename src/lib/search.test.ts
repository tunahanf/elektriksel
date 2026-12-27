import { describe, expect, it } from 'vitest'
import { ALL_PROVINCES } from '@/data/regions'
import { matchesTr, normalizeTr, searchTr } from './search'

const find = (q: string) => ALL_PROVINCES.filter((p) => matchesTr(p, q))

describe('normalizeTr', () => {
  it('Türkçe büyük/küçük harf ve aksanları sadeleştirir', () => {
    expect(normalizeTr('İZMİR')).toBe('izmir')
    expect(normalizeTr('Iğdır')).toBe('igdir')
    expect(normalizeTr('Çanakkale')).toBe('canakkale')
    expect(normalizeTr('  Şanlıurfa ')).toBe('sanliurfa')
    expect(normalizeTr('Gümüşhane')).toBe('gumushane')
  })
})

describe('matchesTr (il arama)', () => {
  it.each([
    ['İzmir', 'İzmir'],
    ['izmir', 'İzmir'],
    ['İZMİR', 'İzmir'],
    ['Muğla', 'Muğla'],
    ['mugla', 'Muğla'],
    ['Çanakkale', 'Çanakkale'],
    ['canakkale', 'Çanakkale'],
    ['Şanlıurfa', 'Şanlıurfa'],
    ['sanliurfa', 'Şanlıurfa'],
    ['Iğdır', 'Iğdır'],
  ])('"%s" → %s', (query, expected) => {
    expect(find(query)).toEqual([expected])
  })

  it('İzmir aramasında Iğdır çıkmaz (önceki hata)', () => {
    expect(find('izm')).not.toContain('Iğdır')
  })

  it('kısmi yazımda eşleşenleri listeler', () => {
    expect(find('ank')).toContain('Ankara')
    expect(find('kır')).toEqual(expect.arrayContaining(['Kırıkkale', 'Kırklareli', 'Kırşehir']))
  })

  it('boş aramada hepsini gösterir', () => {
    expect(find('')).toHaveLength(ALL_PROVINCES.length)
  })
})

describe('searchTr (sıralı arama)', () => {
  it('yazılanla başlayanları öne alır', () => {
    expect(searchTr(ALL_PROVINCES, 'kır').slice(0, 3)).toEqual(['Kırıkkale', 'Kırklareli', 'Kırşehir'])
    expect(searchTr(ALL_PROVINCES, 'kır')).toContain('Çankırı')
  })

  it('boş aramada listeyi aynen döndürür', () => {
    expect(searchTr(ALL_PROVINCES, '  ')).toEqual(ALL_PROVINCES)
  })
})
