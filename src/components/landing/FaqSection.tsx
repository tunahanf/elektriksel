import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { BlurFade } from '@/components/ui/blur-fade'
import { FAQ } from '@/data/faq'
import { SectionHeading } from './SectionHeading'

export function FaqSection() {
  return (
    <section id="sorular" aria-labelledby="sorular-baslik" className="mx-auto max-w-3xl scroll-mt-20 px-5 py-20">
      <BlurFade inView>
        <SectionHeading id="sorular-baslik" title="Sık Sorulan" faded="Sorular" className="mx-auto text-center" />
      </BlurFade>
      <Accordion className="mt-12 gap-3">
        {FAQ.map((item, i) => (
          <BlurFade key={item.question} inView delay={i * 0.05}>
            <AccordionItem value={item.question} className="rounded-2xl border bg-card px-5 shadow-[0_1px_2px_rgb(20_40_79/0.05)] not-last:border-b">
              <AccordionTrigger className="min-h-14 cursor-pointer items-center gap-4 py-4 text-base focus-visible:ring-primary">{item.question}</AccordionTrigger>
              <AccordionContent className="max-w-prose pb-5 text-base leading-relaxed text-muted-foreground">{item.answer}</AccordionContent>
            </AccordionItem>
          </BlurFade>
        ))}
      </Accordion>
    </section>
  )
}
