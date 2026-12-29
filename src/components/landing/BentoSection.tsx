import { useRef } from 'react'
import { useInView } from 'motion/react'
import { ArrowRight, CircleCheck, CircleHelp, CircleX, TrendingDown, type LucideIcon } from 'lucide-react'
import CardSwap, { Card as SwapCard } from '@/components/CardSwap'
import { InfoTip } from '@/components/app/InfoTip'
import { AnimatedList } from '@/components/ui/animated-list'
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid'
import { BlurFade } from '@/components/ui/blur-fade'
import { NumberTicker } from '@/components/ui/number-ticker'
import { SKTT_FACTOR, SKTT_LIMIT_KWH, type SubscriberType } from '@/config/tariff'
import type { GlossaryKey } from '@/data/glossary'
import { MONTH_LABELS } from '@/data/sample'
import { compareOffer } from '@/lib/decision'
import { formatKwh, formatUnitPrice } from '@/lib/format'
import { currentThreshold, MARKET } from '@/lib/pricing'
import { quickAnswer } from '@/lib/quickAnswer'
import { cn } from '@/lib/utils'
import { FlowDiagram } from './FlowDiagram'
import { MonthlyPriceChart } from './MonthlyPriceChart'
import { SectionHeading } from './SectionHeading'

const PERIOD = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
const monthName = (month: string) => PERIOD.format(new Date(`${month}-01T12:00:00Z`))
const factor = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 4 })
const TIP = 'ml-1 text-white/70 hover:bg-white/15 hover:text-white data-popup-open:bg-white/15 data-popup-open:text-white'

export function BentoSection() {
  const first = MARKET.monthly[0].month
  const last = MARKET.monthly[MARKET.monthly.length - 1].month
  return (
    <section aria-labelledby="limit-baslik" className="relative mx-auto max-w-6xl px-5 py-20">
      <div aria-hidden="true" className="pointer-events-none absolute top-1/4 left-1/2 -z-10 h-[60%] w-screen -translate-x-1/2 bg-[radial-gradient(closest-side,oklch(0.9_0.05_250/0.7),transparent)]" />
      <BlurFade inView>
        <SectionHeading id="limit-baslik" title="Cevabın Arkasında" faded="Ne Var?" description="Yıllık limit, geçiş eşiği ve gerçek borsa verisi. Hesabın her adımını burada görebilirsiniz." className="mx-auto text-center" />
      </BlurFade>
      <BentoGrid className="mt-14">
        <BlurFade inView className="lg:col-span-5">
          <BentoCard name="Üç Bilgi Girer, Net Cevap Çıkar" description="Tüketiminizi siz yazarsınız, yıllık limiti ve borsa fiyatını biz ekleriz.">
            <FlowDiagram />
          </BentoCard>
        </BlurFade>
        <BlurFade inView className="lg:col-span-3">
          <BentoCard name="Önce Yıllık Limitinize Bakarız" description="Altındaysanız devlet destekli tarifede kalırsınız. Üstündeyseniz destek biter ve teklif toplamak anlamlı olur.">
            <LimitGauges />
          </BentoCard>
        </BlurFade>
        <BlurFade inView delay={0.1} className="lg:col-span-2">
          <BentoCard tone="dark" name="Her Teklif Kazandırmaz" description="Teklifi geçiş eşiğiyle karşılaştırırız.">
            <OfferFeed />
          </BentoCard>
        </BlurFade>
        <BlurFade inView className="lg:col-span-2">
          <BentoCard name="Dört Net Cevap" description="Durumunuza göre bunlardan birini, gerekçesiyle söyleriz.">
            <DecisionDeck />
          </BentoCard>
        </BlurFade>
        <BlurFade inView delay={0.1} className="lg:col-span-3">
          <BentoCard tone="dark" name="Gerçek Borsa Verisi" description={`${monthName(first)} ile ${monthName(last)} arasındaki aylık fiyatlar.`}>
            <MonthlyPriceChart monthly={MARKET.monthly} />
          </BentoCard>
        </BlurFade>
        <BlurFade inView className="scroll-mt-24 lg:col-span-3" id="gecis-esigi">
          <BentoCard tone="dark" name="Geçiş Eşiği Nasıl Bulunur?" description="Bir teklif bu bedelin belirgin biçimde altındaysa kazanırsınız, üstündeyse kaybedersiniz.">
            <ThresholdSum />
          </BentoCard>
        </BlurFade>
        <BlurFade inView delay={0.1} className="lg:col-span-2">
          <BentoCard name="Faturanız Eksik Olabilir" description="Girdiğiniz ayların ortalamasıyla eksik ayları tamamlarız.">
            <MonthGrid />
          </BentoCard>
        </BlurFade>
      </BentoGrid>
      <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-pretty text-muted-foreground">
        Eşik son 12 ayın ortalamasıyla hesaplanır, fiyatlar değiştikçe değişeceği için yaklaşıktır. Vergiler ve dağıtım bedeli dahil değildir.
      </p>
    </section>
  )
}

const GAUGES: readonly { label: string; type: SubscriberType; kwh: number }[] = [
  { label: 'Örnek Ev', type: 'mesken', kwh: 2400 },
  { label: 'Örnek İşyeri', type: 'ticarethane', kwh: 28_000 },
]

function LimitGauges() {
  return (
    <div className="grid gap-3">
      {GAUGES.map(({ label, type, kwh }) => {
        const limit = SKTT_LIMIT_KWH[type]
        const over = kwh >= limit
        const scale = Math.max(kwh, limit)
        return (
          <div key={type} className="rounded-2xl bg-secondary p-4 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <div>
                <p className="text-sm text-muted-foreground">{label}</p>
                <p className="text-3xl font-semibold tracking-tight"><NumberTicker value={kwh} /> <span className="text-base font-medium text-muted-foreground">kWh</span></p>
              </div>
              <span className={cn('rounded-full px-3 py-1 text-sm font-medium', over ? 'bg-accent text-accent-foreground' : 'bg-saving/15 text-[oklch(0.4_0.1_158)]')}>
                {over ? 'Teklif Toplayın' : 'Yerinizde Kalın'}
              </span>
            </div>
            <div className="relative mt-3 h-2.5 rounded-full bg-border">
              <div className={cn('h-full rounded-full', over ? 'bg-energy' : 'bg-saving')} style={{ width: `${(kwh / scale) * 100}%` }} />
              {over && <span className="absolute inset-y-[-4px] w-0.5 bg-primary" style={{ left: `${(limit / scale) * 100}%` }} />}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Limit {formatKwh(limit)}</p>
          </div>
        )
      })}
    </div>
  )
}

/** Örnek teklifler eşikten türetilir; piyasa verisi yenilenince de doğru kalır. */
const OFFER_RATIOS = [1.08, 0.94, 1.15, 0.88] as const

function OfferFeed() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const threshold = currentThreshold('ticarethane')
  return (
    <>
      <div ref={ref} className="flex h-72 flex-col justify-start overflow-hidden mask-b-from-80%">
        {inView && (
          <AnimatedList delay={900} className="gap-2.5">
            {OFFER_RATIOS.map((ratio, i) => {
              const gains = compareOffer(threshold * ratio, threshold, 1).kind === 'gain'
              const Icon = gains ? CircleCheck : CircleX
              return (
                <div key={ratio} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3">
                  <Icon className={cn('size-5 shrink-0', gains ? 'text-[oklch(0.85_0.13_158)]' : 'text-[oklch(0.82_0.1_35)]')} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-white/75">Örnek Teklif {i + 1}</span>
                    <span className="font-semibold tabular-nums">{formatUnitPrice(threshold * ratio)}</span>
                  </span>
                  <span className="text-sm font-medium">{gains ? 'Kazandırır' : 'Kaybettirir'}</span>
                </div>
              )
            })}
          </AnimatedList>
        )}
      </div>
      <p className="text-sm text-white/75">İşyerleri için eşik yaklaşık {formatUnitPrice(threshold)}.</p>
    </>
  )
}

const DECISIONS: readonly { kwh: number; icon: LucideIcon; color: string }[] = [
  { kwh: 2000, icon: CircleCheck, color: 'bg-saving/15 text-[oklch(0.4_0.1_158)]' },
  { kwh: 2800, icon: CircleHelp, color: 'bg-accent text-accent-foreground' },
  { kwh: 3300, icon: TrendingDown, color: 'bg-accent text-accent-foreground' },
  { kwh: 5000, icon: ArrowRight, color: 'bg-secondary text-primary' },
]

function DecisionDeck() {
  return (
    <div className="h-64 w-full">
      <CardSwap theme="light" width={300} height={170} cardDistance={26} verticalDistance={30} skewAmount={4} delay={3200} cardRadius={18}>
        {DECISIONS.map(({ kwh, icon: Icon, color }) => {
          const answer = quickAnswer(String(kwh), 'mesken')
          return (
            <SwapCard key={kwh}>
              <div className="flex h-full flex-col justify-between bg-card p-5 text-foreground">
                <span className={cn('grid size-10 place-items-center rounded-xl', color)}><Icon className="size-5" /></span>
                {answer.kind === 'answer' && (
                  <div>
                    <p className="text-lg leading-snug font-semibold tracking-tight">{answer.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Örnek ev: {formatKwh(kwh)}</p>
                  </div>
                )}
              </div>
            </SwapCard>
          )
        })}
      </CardSwap>
    </div>
  )
}

function ThresholdSum() {
  return (
    <dl>
      <SumRow label="Piyasa Takas Fiyatı" term="ptf" value={formatUnitPrice(MARKET.ptfAnnualAvgTlMwh / 1000)} />
      <SumRow label="Yenilenebilir Enerji Destek Maliyeti" term="support" value={`+ ${formatUnitPrice(MARKET.supportAnnualAvgTlMwh / 1000)}`} />
      <SumRow label="Evler İçin Resmi Katsayı" value={`× ${factor.format(SKTT_FACTOR.mesken)}`} />
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1 pt-5">
        <dt className="text-white/75">Evler İçin Eşik (Yaklaşık)<InfoTip term="threshold" className={TIP} /></dt>
        <dd className="text-5xl font-semibold tracking-tight text-energy">
          <NumberTicker value={currentThreshold('mesken')} decimalPlaces={2} /> <span className="text-lg font-medium text-white/75">TL/kWh</span>
        </dd>
      </div>
    </dl>
  )
}

function SumRow({ label, value, term }: { label: string; value: string; term?: GlossaryKey }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/15 py-3">
      <dt className="text-white/85">{label}{term && <InfoTip term={term} className={TIP} />}</dt>
      <dd className="shrink-0 font-semibold tabular-nums">{value}</dd>
    </div>
  )
}

const MISSING_MONTHS: readonly number[] = [3, 4, 9]

function MonthGrid() {
  return (
    <>
      <ul className="grid grid-cols-3 gap-2">
        {MONTH_LABELS.map((month, i) => {
          const missing = MISSING_MONTHS.includes(i)
          return (
            <li key={month} className={cn('rounded-xl px-3 py-2.5 text-sm font-medium', missing ? 'border border-dashed border-energy bg-accent/60 text-accent-foreground' : 'bg-secondary')}>
              {month}
              <span className="block text-xs font-normal text-muted-foreground">{missing ? 'Tamamlanır' : 'Girildi'}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}
