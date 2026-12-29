import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { pageFor } from '@/lib/route'
import { Root } from './Root.tsx'

const page = pageFor(window.location.pathname)
document.title = page === 'calculator' ? 'Hesapla | Elektriksel' : 'Elektriksel | Tedarikçinizi Değiştirmeli Misiniz?'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root page={page} />
  </StrictMode>,
)
