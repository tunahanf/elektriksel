import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { CircleCheck, Mail, PlugZap, ReceiptText, type LucideIcon } from 'lucide-react'
import BorderGlow from '@/components/BorderGlow'
import { BlurFade } from '@/components/ui/blur-fade'
import { cablePath, type Point } from '@/lib/cablePath'
import { formatKwh } from '@/lib/format'
import { quickAnswer } from '@/lib/quickAnswer'
import { cn } from '@/lib/utils'
import { TypedText } from './TypedText'
import { SectionHeading } from './SectionHeading'

interface Step {
  icon: LucideIcon
  title: string
  body: string
  preview: ReactNode
}

const EXAMPLE_KWH = 28_000
const EXAMPLE = quickAnswer(String(EXAMPLE_KWH), 'ticarethane')

const STEPS: readonly Step[] = [
  {
    icon: ReceiptText,
    title: 'Tüketiminizi Girin',
    body: 'Yıllık toplamı yazın, ayları tek tek girin ya da tüketim dosyanızı yükleyin. Eksik ayları ortalamanızla tamamlarız.',
    preview: (
      <dl className="grid gap-3 text-sm">
        <PreviewRow label="Abone Türü" value="Ticarethane (İşyeri)" />
        <PreviewRow label="Yıllık Tüketim" value={formatKwh(EXAMPLE_KWH)} />
      </dl>
    ),
  },
  {
    icon: CircleCheck,
    title: 'Cevabınızı Görün',
    body: 'Kalmanız mı, tüketiminizi azaltmanız mı, yoksa teklif toplamanız mı gerektiğini gerekçesiyle söyleriz.',
    preview: EXAMPLE.kind === 'answer' && (
      <>
        <p className="text-xl font-semibold tracking-tight">{EXAMPLE.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{EXAMPLE.summary}</p>
      </>
    ),
  },
  {
    icon: Mail,
    title: 'Teklif İsteyin',
    body: 'Bölgenizdeki tedarikçileri seçin, teklif e-postanızı hazırlayalım. Göndermek size kalır.',
    preview: (
      <>
        <p className="text-sm font-semibold">Elektrik Tedariki İçin Teklif Talebi</p>
        <TypedText>
          {`Merhaba, işyerimin yıllık elektrik tüketimi ${formatKwh(EXAMPLE_KWH)}. Kilovatsaat başına enerji bedeli teklifinizi rica ederim.`}
        </TypedText>
      </>
    ),
  },
]

/** Adım satırlarının `md:` düzeniyle aynı sınır; liste değil ekran genişliğine bakar. */
const DESKTOP_QUERY = '(min-width: 48rem)'
const MOBILE_CABLE_X = 22
/** Telefonda simge satırın 48 piksel altında başlar ve 44 piksel yüksektir. */
const MOBILE_ICON_CENTER = 70
const DESKTOP_INSET = 56
const CORNER_RADIUS = 48

interface Cable {
  width: number
  height: number
  d: string
}

/** Kabloyu adımların ekrandaki gerçek yerine göre çizer. */
function useCable() {
  const ref = useRef<HTMLOListElement>(null)
  const [cable, setCable] = useState<Cable>({ width: 0, height: 0, d: '' })

  useLayoutEffect(() => {
    const list = ref.current
    if (!list) return
    const measure = () => {
      const { offsetWidth: width, offsetHeight: height } = list
      const rows = Array.from(list.children).filter((el): el is HTMLLIElement => el instanceof HTMLLIElement)
      setCable({ width, height, d: cablePath(cablePoints(width, rows, window.matchMedia(DESKTOP_QUERY).matches), CORNER_RADIUS) })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    measure()
    return () => observer.disconnect()
  }, [])

  return { ref, cable }
}

/** Kablo ilk adımın simgesinde başlar, son adımın simgesinde biter. */
function cablePoints(width: number, rows: readonly HTMLLIElement[], isDesktop: boolean): Point[] {
  const first = rows[0]
  const last = rows[rows.length - 1]
  if (!first || !last) return []
  const iconY = (row: HTMLLIElement) => row.offsetTop + (isDesktop ? row.offsetHeight / 2 : MOBILE_ICON_CENTER)
  if (!isDesktop) return [{ x: MOBILE_CABLE_X, y: iconY(first) }, { x: MOBILE_CABLE_X, y: iconY(last) }]
  const sideX = (row: number) => (row % 2 === 0 ? width - DESKTOP_INSET : DESKTOP_INSET)
  const turns = rows.slice(1).flatMap((row, i) => [{ x: sideX(i), y: row.offsetTop }, { x: sideX(i + 1), y: row.offsetTop }])
  return [{ x: sideX(0), y: iconY(first) }, ...turns, { x: sideX(rows.length - 1), y: iconY(last) }]
}

export function HowItWorks() {
  const { ref, cable } = useCable()
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 65%', 'end 65%'] })
  const fullCharge = useMotionValue(1)
  const charge = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <section id="nasil-calisir" aria-labelledby="nasil-baslik" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-5xl px-5">
        <BlurFade inView>
          <SectionHeading id="nasil-baslik" title="Üç Adımda" faded="Cevaptan Teklife" className="mx-auto text-center" />
        </BlurFade>
        <ol ref={ref} className="relative mt-14">
          <svg aria-hidden="true" width={cable.width} height={cable.height} className="pointer-events-none absolute inset-0" fill="none">
            <path d={cable.d} strokeWidth="14" className="stroke-[oklch(0.86_0.025_250)]" />
            <motion.path d={cable.d} strokeWidth="6" className="stroke-energy" style={{ pathLength: reduceMotion ? fullCharge : charge }} />
          </svg>
          {STEPS.map((step, i) => (
            <StepRow key={step.title} step={step} index={i} />
          ))}
        </ol>
      </div>
    </section>
  )
}

function StepRow({ step, index }: { step: Step; index: number }) {
  const { icon: Icon, title, body, preview } = step
  const cableOnRight = index % 2 === 0
  return (
    <li className={cn('relative grid items-center gap-6 py-12 pl-16 md:grid-cols-2 md:gap-12 md:py-24', cableOnRight ? 'md:pr-36 md:pl-0' : 'md:pr-0 md:pl-36')}>
      <span
        className={cn(
          'absolute top-12 left-0 grid size-11 place-items-center rounded-xl bg-primary text-energy md:top-1/2 md:size-20 md:-translate-y-1/2 md:rounded-3xl',
          cableOnRight ? 'md:right-4 md:left-auto' : 'md:left-4',
        )}
      >
        <Icon className="size-5 md:size-8" strokeWidth={1.75} />
      </span>
      <div>
        <h3 className="text-2xl font-semibold tracking-tight">{title}</h3>
        <p className="mt-3 leading-relaxed text-muted-foreground">{body}</p>
      </div>
      <BorderGlow backgroundColor="#ffffff" glowColor="42 95 55" colors={['#fcbf14', '#3987e5', '#7db8ff']} borderRadius={20} glowRadius={24} glowIntensity={0.7} fillOpacity={0.25}>
        <div className="p-5">
        <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <PlugZap className="size-3.5" /> Örnek
        </p>
        {preview}
        </div>
      </BorderGlow>
    </li>
  )
}

function PreviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 border-b pb-3 last:border-0 last:pb-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  )
}
