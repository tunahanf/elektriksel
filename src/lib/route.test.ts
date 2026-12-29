import { describe, expect, it } from 'vitest'
import { calculatorHref, pageFor, readPrefill } from './route'

describe('pageFor', () => {
  it.each([
    ['/', 'landing'],
    ['/hesapla', 'calculator'],
    ['/hesapla/', 'calculator'],
    ['/bilinmeyen', 'landing'],
  ])('%s → %s', (path, page) => {
    expect(pageFor(path)).toBe(page)
  })
})

describe('calculatorHref', () => {
  it('tüketimi adresin sunucuya gitmeyen kısmında taşır', () => {
    expect(calculatorHref('mesken', 3400)).toBe('/hesapla#tur=mesken&tuketim=3400')
  })

  it('tüketim yoksa sade adres verir', () => {
    expect(calculatorHref('sanayi', null)).toBe('/hesapla')
  })
})

describe('readPrefill', () => {
  it('yazılan adresi geri okur', () => {
    const { hash } = new URL(calculatorHref('ticarethane', 28_000), 'https://ornek.test')
    expect(readPrefill(hash)).toEqual({ subscriberType: 'ticarethane', kwh: 28_000 })
  })

  it.each(['', '#teklif', '#tur=uzay&tuketim=3400', '#tur=mesken&tuketim=abc', '#tur=mesken&tuketim=-5', '#tur=mesken', '#tur=toString&tuketim=5'])(
    'bozuk değeri yok sayar: "%s"',
    (hash) => {
      expect(readPrefill(hash)).toBeNull()
    },
  )
})
