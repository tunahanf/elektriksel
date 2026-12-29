import BlurText from '@/components/BlurText'
import { BlurFade } from '@/components/ui/blur-fade'
import { Curve } from './Curve'
import { QuickCalculator } from './QuickCalculator'
import { Skyline } from './Skyline'

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-linear-to-b from-[oklch(0.27_0.09_260)] via-[oklch(0.45_0.12_256)] via-55% to-[oklch(0.86_0.06_85)] px-5 pt-32 pb-6 sm:pt-36">
      <div className="absolute inset-0 -z-10">
        <Skyline />
        <Curve side="bottom" />
      </div>
      <div className="mx-auto grid max-w-5xl justify-items-center text-center">
        <h1 className="text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
          <BlurText text="Elektrik Tedarikçinizi" delay={90} className="justify-center" />{' '}
          <em className="font-serif text-[1.08em] font-normal tracking-normal">
            <BlurText text="Değiştirmeli Misiniz?" delay={140} direction="bottom" className="justify-center" />
          </em>
        </h1>
        <BlurFade delay={0.35}>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-white/90">
            Bazıları için cevap evet, bazıları için hayır. Yıllık tüketiminizi yazın, sizin için doğru olanı hemen söyleyelim.
          </p>
        </BlurFade>
        <BlurFade delay={0.5} offset={24} direction="up" className="mt-9 flex w-full justify-center">
          <QuickCalculator />
        </BlurFade>
      </div>
    </section>
  )
}
