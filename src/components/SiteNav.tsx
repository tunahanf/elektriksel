import { useEffect, useState } from 'react'
import { ArrowRight, Zap } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { calculatorHref, type Page } from '@/lib/route'
import { currentReadingLine } from '@/lib/readingLine'
import { cn } from '@/lib/utils'

interface NavItem {
  id: string
  label: string
}

interface NavContent {
  items: readonly NavItem[]
  action: { href: string; label: string }
  /** Bu öğe sayfada yokken hiçbir bölüm seçilmez: bölümler kısayken işaret menüden menüye atlar. */
  activeWhen?: string
}

const NAV: Record<Page, NavContent> = {
  landing: {
    items: [
      { id: 'gecis-esigi', label: 'Geçiş Eşiği' },
      { id: 'nasil-calisir', label: 'Nasıl Çalışır?' },
      { id: 'sorular', label: 'Sorular' },
    ],
    action: { href: calculatorHref('mesken', null), label: 'Hesapla' },
  },
  calculator: {
    items: [
      { id: 'basla', label: 'Tüketim' },
      { id: 'degistirmeli-miyim', label: 'Değiştirmeli Miyim?' },
      { id: 'teklif', label: 'Teklif' },
    ],
    action: { href: '#teklif', label: 'Teklif Al' },
    activeWhen: '[data-steps-open]',
  },
}

/** Bölümler arasındaki boşlukta son geçilen bölüm seçili kalır. */
function currentSection({ items, activeWhen }: NavContent): string | null {
  if (activeWhen && !document.querySelector(activeWhen)) return null
  const line = currentReadingLine()
  const passed = items.filter(({ id }) => {
    const top = document.getElementById(id)?.getBoundingClientRect().top
    return top !== undefined && top <= line
  })
  return passed.at(-1)?.id ?? null
}

function useActiveSection(content: NavContent): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const update = () => setActive(currentSection(content))
    update()
    // Bölümler açılıp kapandıkça kaydırmadan da yükseklik değişir.
    const resize = new ResizeObserver(update)
    resize.observe(document.body)
    window.addEventListener('scroll', update, { passive: true })
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', update)
    }
  }, [content])

  return active
}

/** İki sayfanın ortak üst çubuğu. */
export function SiteNav({ page }: { page: Page }) {
  const { action } = NAV[page]

  return (
    <header className="fixed inset-x-0 top-3 z-30 px-3">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 rounded-full bg-card pr-1.5 pl-4 shadow-[0_8px_30px_-12px_rgb(10_25_60/0.45)]">
        <a href="/" className="flex min-h-11 items-center gap-2 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-primary">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-energy">
            <Zap aria-hidden="true" className="size-4" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight">Elektriksel</span>
        </a>

        <SectionLinks key={page} content={NAV[page]} />

        <a href={action.href} className={cn(buttonVariants(), 'h-11 rounded-full bg-energy px-5 text-energy-foreground hover:bg-energy/90')}>
          {action.label} <ArrowRight />
        </a>
      </div>
    </header>
  )
}

function SectionLinks({ content }: { content: NavContent }) {
  const active = useActiveSection(content)

  return (
    <nav aria-label="Sayfa Bölümleri" className="hidden md:block">
      <ul className="flex items-center">
        {content.items.map(({ id, label }) => {
          const isActive = active === id
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={isActive ? 'true' : undefined}
                className={cn(
                  'flex h-9 items-center rounded-full px-4 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
