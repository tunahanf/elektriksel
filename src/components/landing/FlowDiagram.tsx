import { useRef, type RefObject } from 'react'
import { ChartColumn, CircleCheck, Gauge, Mail, ReceiptText, Zap, type LucideIcon } from 'lucide-react'
import { AnimatedBeam } from '@/components/ui/animated-beam'
import { cn } from '@/lib/utils'

const BEAM = { pathColor: '#14284f', pathOpacity: 0.12, gradientStartColor: '#fcbf14', gradientStopColor: '#3987e5', duration: 4 } as const

/** Hangi bilgilerin girip neyin çıktığını akan ışıkla gösterir. */
export function FlowDiagram() {
  const container = useRef<HTMLDivElement>(null)
  const usage = useRef<HTMLSpanElement>(null)
  const limit = useRef<HTMLSpanElement>(null)
  const price = useRef<HTMLSpanElement>(null)
  const hub = useRef<HTMLSpanElement>(null)
  const answer = useRef<HTMLSpanElement>(null)
  const email = useRef<HTMLSpanElement>(null)

  return (
    <div ref={container} className="relative mx-auto flex w-full max-w-3xl items-center justify-between py-2">
      <AnimatedBeam containerRef={container} fromRef={usage} toRef={hub} curvature={50} delay={0} {...BEAM} />
      <AnimatedBeam containerRef={container} fromRef={limit} toRef={hub} delay={0.4} {...BEAM} />
      <AnimatedBeam containerRef={container} fromRef={price} toRef={hub} curvature={-50} delay={0.8} {...BEAM} />
      <AnimatedBeam containerRef={container} fromRef={hub} toRef={answer} delay={1.2} {...BEAM} />
      <AnimatedBeam containerRef={container} fromRef={hub} toRef={email} delay={1.6} {...BEAM} />
      <ul className="grid gap-5">
        <Node nodeRef={usage} icon={ReceiptText} label="Tüketiminiz" />
        <Node nodeRef={limit} icon={Gauge} label="Yıllık Limit" />
        <Node nodeRef={price} icon={ChartColumn} label="Borsa Fiyatı" />
      </ul>
      <span ref={hub} className="relative z-10 grid size-18 place-items-center rounded-3xl bg-primary text-energy shadow-[0_12px_30px_-10px_rgb(20_40_79/0.6)] sm:size-22">
        <Zap aria-hidden="true" className="size-9" strokeWidth={2} />
        <span className="sr-only">Elektriksel Hesabı</span>
      </span>
      <ul className="grid gap-10">
        <Node nodeRef={answer} icon={CircleCheck} label="Cevabınız" strong />
        <Node nodeRef={email} icon={Mail} label="Teklif E-postanız" strong />
      </ul>
    </div>
  )
}

function Node({ nodeRef, icon: Icon, label, strong }: { nodeRef: RefObject<HTMLSpanElement | null>; icon: LucideIcon; label: string; strong?: boolean }) {
  return (
    <li className="relative z-10 grid w-24 justify-items-center gap-1.5 text-center text-xs font-medium sm:w-32 sm:text-sm">
      <span ref={nodeRef} className={cn('grid size-12 place-items-center rounded-2xl border bg-card shadow-sm', strong && 'border-energy bg-[#fff8e1]')}>
        <Icon aria-hidden="true" className="size-5" />
      </span>
      {label}
    </li>
  )
}
