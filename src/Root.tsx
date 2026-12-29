import { Activity, lazy, Suspense, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { LandingPage } from '@/components/landing/LandingPage'
import { SiteNav } from '@/components/SiteNav'
import { useRoute } from '@/lib/useRoute'

const loadCalculator = () => import('./App.tsx')
const App = lazy(loadCalculator)

const PRELOAD_TIMEOUT_MS = 2000

/** Hesaplama sayfası ayrı pakettedir; tanıtım sayfası açılıp boşa çıkınca arka planda iner, tıklayınca beklenmez. */
function usePreloadCalculator() {
  useEffect(() => {
    const preload = () => void loadCalculator().catch(() => undefined)
    if (typeof requestIdleCallback === 'undefined') {
      const timer = setTimeout(preload, PRELOAD_TIMEOUT_MS)
      return () => clearTimeout(timer)
    }
    const handle = requestIdleCallback(preload, { timeout: PRELOAD_TIMEOUT_MS })
    return () => cancelIdleCallback(handle)
  }, [])
}

export function Root() {
  usePreloadCalculator()
  const { page, visit } = useRoute(loadCalculator)
  const isCalculator = page === 'calculator'
  const [calculatorOpened, setCalculatorOpened] = useState(isCalculator)
  if (isCalculator && !calculatorOpened) setCalculatorOpened(true)

  return (
    <MotionConfig reducedMotion="user">
      {/* Sınır iki sayfayı birden sarar: geçişte eski sayfa, yenisi hazır olana dek ekranda kalır; araya yükleme ekranı girmez. */}
      <Suspense fallback={<p role="status" className="p-10 pt-28 text-center text-muted-foreground">Hesaplama sayfası açılıyor.</p>}>
        <SiteNav key={visit} page={page} />
        {!isCalculator && <LandingPage />}
        {/* Tanıtım sayfasına dönülünce gizlenir ama silinmez; girilen aylar geri gelince yerinde durur. */}
        {(isCalculator || calculatorOpened) && (
          <Activity mode={isCalculator ? 'visible' : 'hidden'}>
            <App key={visit} />
          </Activity>
        )}
      </Suspense>
    </MotionConfig>
  )
}
