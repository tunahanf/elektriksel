import { Zap } from 'lucide-react'
import { BlurFade } from '@/components/ui/blur-fade'
import { Faq } from '@/components/ui/faq'
import { FAQ } from '@/data/faq'
import { SectionHeading } from './SectionHeading'

export function FaqSection() {
  return (
    <section id="sorular" aria-labelledby="sorular-baslik" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-20">
      <BlurFade inView>
        <SectionHeading id="sorular-baslik" title="Sık Sorulan" faded="Sorular" className="mx-auto text-center" />
      </BlurFade>
      <BlurFade inView delay={0.05} className="mt-12">
        <Faq items={FAQ} avatar={<Zap className="size-4" strokeWidth={2.5} />} />
      </BlurFade>
    </section>
  )
}
