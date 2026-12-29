import BlurText from '@/components/BlurText'
import { InteractiveHoverLink } from '@/components/ui/interactive-hover-button'
import { calculatorHref } from '@/lib/route'
import { Curve } from './Curve'
import { Skyline } from './Skyline'

export function ClosingSection() {
  return (
    <section className="relative isolate overflow-hidden bg-linear-to-b from-[oklch(0.27_0.09_260)] to-[oklch(0.52_0.12_256)] px-5 pt-40 pb-88 text-center text-white sm:pt-52">
      <div className="absolute inset-0 -z-10">
        <Curve side="top" />
        <Skyline />
      </div>
      <h2 className="text-4xl font-semibold tracking-tight sm:text-6xl">
        <BlurText text="Son Faturalarınızı Alın," delay={80} className="justify-center" />{' '}
        <em className="font-serif text-[1.08em] font-normal tracking-normal">
          <BlurText text="Cevabınızı Görün" delay={120} direction="bottom" className="justify-center" />
        </em>
      </h2>
      <p className="mx-auto mt-5 max-w-md text-lg text-white/90">Ücretsizdir ve üyelik gerekmez.</p>
      <InteractiveHoverLink href={calculatorHref('mesken', null)} className="mt-8 h-13 bg-white px-9 text-primary">
        Hesaplamaya Başla
      </InteractiveHoverLink>
    </section>
  )
}
