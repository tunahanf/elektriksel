import { startTransition, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { inAppTarget, pageFor, readPrefill, type Page } from './route'

const TITLES: Record<Page, string> = {
  landing: 'Elektriksel | Tedarikçinizi Değiştirmeli Misiniz?',
  calculator: 'Hesapla | Elektriksel',
}

export interface Route {
  page: Page
  /** Yeni bir tüketimle gelindiğinde artar; hesaplama sayfası o değerle baştan açılır. */
  visit: number
}

/** Yeni sayfaya geçince en üste çıkar ve klavye odağını başlığa taşır. */
function showPageStart() {
  window.scrollTo({ top: 0, behavior: 'instant' })
  const heading = [...document.querySelectorAll<HTMLElement>('main h1')].find((h) => h.offsetParent !== null)
  if (!heading) return
  heading.tabIndex = -1
  heading.style.outline = 'none'
  heading.focus({ preventScroll: true })
}

/** Site içi bağlantıları sayfayı baştan yüklemeden açar. */
export function useRoute(loadCalculator: () => Promise<unknown>): Route {
  const [route, setRoute] = useState<Route>(() => ({ page: pageFor(window.location.pathname), visit: 0 }))
  const openedByLink = useRef(false)

  useEffect(() => {
    const show = (hasNewUsage: boolean) => {
      const page = pageFor(window.location.pathname)
      startTransition(() =>
        setRoute((r) => (r.page === page && !hasNewUsage ? r : { page, visit: hasNewUsage ? r.visit + 1 : r.visit })),
      )
    }

    const onClick = async (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest('a') : null
      const href = link && inAppTarget(event, { href: link.getAttribute('href') ?? '', target: link.target, download: link.download })
      if (!href) return
      event.preventDefault()
      const { pathname, hash } = new URL(href, window.location.origin)
      const page = pageFor(pathname)
      if (page === pageFor(window.location.pathname)) {
        window.scrollTo({ top: 0 })
        return
      }
      try {
        if (page === 'calculator') await loadCalculator()
      } catch {
        // Paket inmediyse (bağlantı koptu ya da site güncellendi) sayfa normal yoldan açılır.
        window.location.assign(href)
        return
      }
      window.history.pushState(null, '', href)
      openedByLink.current = true
      show(readPrefill(hash) !== null)
    }

    const onPopState = () => show(false)
    document.addEventListener('click', onClick)
    window.addEventListener('popstate', onPopState)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPopState)
    }
  }, [loadCalculator])

  useLayoutEffect(() => {
    document.title = TITLES[route.page]
    if (!openedByLink.current) return
    openedByLink.current = false
    showPageStart()
  }, [route])

  return route
}
