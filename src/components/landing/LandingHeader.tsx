import { ArrowRight, Zap } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { calculatorHref } from '@/lib/route'
import { cn } from '@/lib/utils'

const LINKS = [
  { href: '#nasil-calisir', label: 'Nasıl Çalışır?' },
  { href: '#gecis-esigi', label: 'Geçiş Eşiği' },
  { href: '#sorular', label: 'Sorular' },
] as const

export function LandingHeader() {
  return (
    <header className="fixed inset-x-0 top-3 z-30 px-3">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 rounded-full bg-card pr-2 pl-4 shadow-[0_8px_30px_-12px_rgb(10_25_60/0.45)]">
        <a href="/" className="flex min-h-11 items-center gap-2 rounded-full outline-none focus-visible:ring-3 focus-visible:ring-primary">
          <span className="grid size-7 place-items-center rounded-md bg-primary text-energy">
            <Zap className="size-4" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight">Elektriksel</span>
        </a>
        <nav aria-label="Sayfa Bölümleri" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-primary">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={calculatorHref('mesken', null)} className={cn(buttonVariants(), 'h-11 rounded-full px-5')}>
          Hesapla <ArrowRight />
        </a>
      </div>
    </header>
  )
}
