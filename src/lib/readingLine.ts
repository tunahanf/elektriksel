const REST = 0.4

interface PagePosition {
  viewport: number
  scrollY: number
  scrollHeight: number
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

/**
 * Kullanıcının okuduğu yerin ekrandaki yüksekliği. Çoğunlukla ekranın üst kısmındadır; sayfanın sonuna
 * yaklaşınca aşağı iner, yoksa kısa son bölüme hiç ulaşılmamış görünür.
 */
export function readingLine({ viewport, scrollY, scrollHeight }: PagePosition): number {
  const rest = viewport * REST
  const maxScroll = Math.max(0, scrollHeight - viewport)
  if (maxScroll === 0) return rest
  const start = Math.max(0, maxScroll - (viewport - rest))
  return rest + (viewport - rest) * clamp01((scrollY - start) / (maxScroll - start))
}

export function currentReadingLine(): number {
  const { clientHeight, scrollHeight } = document.documentElement
  return readingLine({ viewport: clientHeight, scrollY: window.scrollY, scrollHeight })
}
