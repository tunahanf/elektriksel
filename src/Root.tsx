import { lazy, Suspense } from 'react'
import { LandingPage } from '@/components/landing/LandingPage'
import type { Page } from '@/lib/route'

/** Hesaplama sayfası ayrı yüklenir; tanıtım sayfası grafik kütüphanesini beklemez. */
const App = lazy(() => import('./App.tsx'))

export function Root({ page }: { page: Page }) {
  if (page === 'landing') return <LandingPage />
  return (
    <Suspense fallback={<p role="status" className="p-10 text-center text-muted-foreground">Hesaplama sayfası açılıyor.</p>}>
      <App />
    </Suspense>
  )
}
