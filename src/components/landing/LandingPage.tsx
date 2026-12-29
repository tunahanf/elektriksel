import { SignatureLink } from '@/components/SignatureLink'
import { DotPattern } from '@/components/ui/dot-pattern'
import { ScrollProgress } from '@/components/ui/scroll-progress'
import { TextReveal } from '@/components/ui/text-reveal'
import { BentoSection } from './BentoSection'
import { ClosingSection } from './ClosingSection'
import { FaqSection } from './FaqSection'
import { Hero } from './Hero'
import { HowItWorks } from './HowItWorks'
import { TopicMarquee } from './TopicMarquee'

/** Son iki kelime bölünmez boşlukla bağlıdır, satır sonunda ayrılmaz. */
const REVEAL_TEXT = 'Cevabı tek bir sayı belirler: yıllık\u00a0tüketiminiz.'

export function LandingPage() {
  return (
    <>
      <ScrollProgress className="h-0.5 from-[#fcbf14] via-[#7db8ff] to-[#3987e5]" />
      <main className="overflow-x-clip">
        <Hero />
        <TopicMarquee />
        <div className="relative">
          <DotPattern width={22} height={22} className="text-primary/20 mask-radial-from-0% mask-radial-to-65%" />
          <TextReveal className="h-[60vh]">{REVEAL_TEXT}</TextReveal>
        </div>
        <BentoSection />
        <HowItWorks />
        <FaqSection />
        <ClosingSection />
      </main>
      {/* Zemin rengi, üstteki binaların rengiyle aynıdır; şehir kesilmeden sayfa altına bağlanır. */}
      <footer className="bg-[oklch(0.36_0.08_258)] text-white/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-10 gap-y-3 px-5 py-10 text-sm">
          <p className="max-w-md text-white/60">Elektriksel bir tedarikçi değildir. Teklif e-postanızı hazırlar, göndermeyi siz yaparsınız.</p>
          <div className="flex items-center gap-6">
            <p className="text-white/60">Fiyat Verisi: EPİAŞ Şeffaflık Platformu</p>
            <SignatureLink />
          </div>
        </div>
      </footer>
    </>
  )
}
