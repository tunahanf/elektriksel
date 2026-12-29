import { describe, expect, it } from 'vitest'
import { readingLine } from './readingLine'

describe('readingLine', () => {
  const page = { viewport: 1000, scrollHeight: 4000 }

  it('sayfanın başında ve ortasında ekranın üst kısmındadır', () => {
    expect(readingLine({ ...page, scrollY: 0 })).toBe(400)
    expect(readingLine({ ...page, scrollY: 1500 })).toBe(400)
  })

  it('sayfa sonunda ekranın altına iner, kısa son bölüm de geçilmiş sayılır', () => {
    expect(readingLine({ ...page, scrollY: 2700 })).toBe(700)
    expect(readingLine({ ...page, scrollY: 3000 })).toBe(1000)
  })

  it('kaydırılamayan sayfada başta kalır', () => {
    expect(readingLine({ viewport: 1000, scrollHeight: 900, scrollY: 0 })).toBe(400)
  })

  it('az kaydırılan sayfada da baştan sona ilerler', () => {
    const short = { viewport: 1000, scrollHeight: 1100 }
    expect(readingLine({ ...short, scrollY: 0 })).toBe(400)
    expect(readingLine({ ...short, scrollY: 100 })).toBe(1000)
  })

  it('telefonun sayfa sonunda esnemesi çizgiyi ekrandan taşırmaz', () => {
    expect(readingLine({ ...page, scrollY: 3050 })).toBe(1000)
    expect(readingLine({ ...page, scrollY: -40 })).toBe(400)
  })
})
