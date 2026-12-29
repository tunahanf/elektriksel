import { describe, expect, it } from 'vitest'
import { calculatorHref, inAppTarget, pageFor, readPrefill } from './route'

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

describe('inAppTarget', () => {
  const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false }
  const link = (href: string, target = '') => ({ href, target, download: '' })

  it.each(['/', '/hesapla', '/hesapla#tur=mesken&tuketim=3400'])('sayfa bağlantısını yakalar: %s', (href) => {
    expect(inAppTarget(click, link(href))).toBe(href)
  })

  it.each(['#teklif', 'https://www.epdk.gov.tr/', '//baska.site/', 'mailto:?subject=a', '/belge.pdf', ''])('başka bağlantıyı tarayıcıya bırakır: "%s"', (href) => {
    expect(inAppTarget(click, link(href))).toBeNull()
  })

  it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }])('yeni sekme gibi özel tıklamaları tarayıcıya bırakır: %o', (extra) => {
    expect(inAppTarget({ ...click, ...extra }, link('/hesapla'))).toBeNull()
  })

  it('yeni sekmede açılan bağlantıyı tarayıcıya bırakır', () => {
    expect(inAppTarget(click, link('/hesapla', '_blank'))).toBeNull()
  })
})
