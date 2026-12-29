import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, Zap } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { id: 'basla', label: 'Tüketim' },
  { id: 'degistirmeli-miyim', label: 'Değiştirmeli Miyim?' },
  { id: 'teklif', label: 'Teklif' },
] as const

type SectionId = (typeof NAV_ITEMS)[number]['id']

function useActiveSection(ids: readonly SectionId[]) {
  const [active, setActive] = useState<SectionId>(ids[0])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length === 0) return
        const top = visible.reduce((a, b) => (a.boundingClientRect.top < b.boundingClientRect.top ? a : b))
        setActive(top.target.id as SectionId)
      },
      { rootMargin: '-30% 0px -60% 0px' },
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [ids])

  return active
}

const SECTION_IDS = NAV_ITEMS.map((item) => item.id)

export function SiteHeader() {
  const active = useActiveSection(SECTION_IDS)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-30 border-b border-transparent bg-background/70 backdrop-blur-xl transition-[border-color,box-shadow]',
        scrolled && 'border-border shadow-[0_1px_12px_-6px_rgb(0_0_0/0.12)]',
      )}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-5">
        <a href="/" className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-energy">
            <Zap className="size-4" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight">Elektriksel</span>
        </a>

        <nav aria-label="Bölümler" className="hidden rounded-full border bg-muted/60 p-1 sm:block">
          <ul className="flex items-center">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'relative block rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                      isActive ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 rounded-full bg-primary"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{item.label}</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <a href="#teklif" className={cn(buttonVariants({ size: 'lg' }), 'rounded-full bg-energy px-4 text-energy-foreground hover:bg-energy/90')}>
          Teklif Al <ArrowRight className="size-4" />
        </a>
      </div>
    </header>
  )
}
