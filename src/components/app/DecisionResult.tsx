import { ArrowRight, CircleCheck, CircleHelp, TrendingDown, type LucideIcon } from 'lucide-react'
import CountUp from '@/components/CountUp'
import { BlurFade } from '@/components/ui/blur-fade'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { FREE_CONSUMER_LIMIT_KWH, SUBSCRIBER_LABELS, type SubscriberType } from '@/config/tariff'
import { decisionCopy } from '@/data/decisionCopy'
import { decideSwitch, type DecisionKind } from '@/lib/decision'
import { canChooseSupplier } from '@/lib/eligibility'
import { formatKwh, formatPercent, formatUnitPrice } from '@/lib/format'
import { currentThreshold } from '@/lib/pricing'
import type { UsageAnalysis } from '@/lib/usage'
import { cn } from '@/lib/utils'
import { InfoTip } from './InfoTip'
import { OfferCheck } from './OfferCheck'
import { StatTile } from './StatTile'
import { VerdictBeam } from './VerdictBeam'

const LOOK: Record<DecisionKind, { icon: LucideIcon; card: string; iconColor: string }> = {
  stay: { icon: CircleCheck, card: 'bg-saving/5 ring-saving/40', iconColor: 'text-saving' },
  protect: { icon: CircleHelp, card: 'bg-accent/60 ring-energy/60', iconColor: 'text-energy-foreground' },
  reduce: { icon: TrendingDown, card: 'bg-accent/60 ring-energy/60', iconColor: 'text-energy-foreground' },
  collect: { icon: ArrowRight, card: 'bg-secondary ring-primary/30', iconColor: 'text-primary' },
}

interface DecisionResultProps {
  analysis: UsageAnalysis
  subscriberType: SubscriberType
}

export function DecisionResult({ analysis, subscriberType }: DecisionResultProps) {
  const threshold = currentThreshold(subscriberType)
  const decision = decideSwitch(analysis.annualKwh, analysis.limitKwh)
  const isOverLimit = decision.kind === 'reduce' || decision.kind === 'collect'
  const { title, reason } = decisionCopy(decision, threshold, analysis.isAnnualized ? analysis.monthsProvided : undefined)
  const { icon: Icon, card, iconColor } = LOOK[decision.kind]

  return (
    <div className="grid gap-4">
      <div className="relative rounded-xl">
        <Card className={card}>
          <CardContent className="grid gap-5 py-2">
            <BlurFade key={decision.kind} className="flex items-start gap-3">
              <Icon className={cn('mt-1 size-6 shrink-0', iconColor)} />
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-balance">{title}</h3>
                <p className="mt-2 max-w-prose leading-relaxed text-muted-foreground">{reason}</p>
                {!canChooseSupplier(analysis.annualKwh) && (
                  <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
                    Yıllık tüketiminiz {formatKwh(FREE_CONSUMER_LIMIT_KWH)} sınırını aşmadığı için 2027'de tedarikçi seçme hakkınız henüz yok.
                    <InfoTip term="freeConsumer" className="ml-1" />
                  </p>
                )}
              </div>
            </BlurFade>
            {isOverLimit && (
              <div>
                <a href="#teklif" className={cn(buttonVariants({ size: 'lg' }), 'h-11 bg-energy px-6 text-energy-foreground hover:bg-energy/90')}>
                  Teklif Al <ArrowRight className="size-4" />
                </a>
              </div>
            )}
          </CardContent>
        </Card>
        <VerdictBeam key={`beam-${decision.kind}`} />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatTile
          label={analysis.isAnnualized ? 'Yıllık Tüketim (Tahmini)' : 'Yıllık Tüketim'}
          value={<><CountUp to={analysis.annualKwh} separator="." duration={1} /> kWh</>}
          hint={analysis.isAnnualized ? `${analysis.monthsProvided} aylık verinizden yıllığa tamamlandı.` : `Aylık ortalamanız ${formatKwh(analysis.monthlyAvgKwh)}.`}
        />
        <StatTile label="Yıllık Limit" value={formatKwh(analysis.limitKwh)} hint={
            <div className="grid gap-1.5">
              <Progress
                aria-label="Limit Doluluğu"
                value={Math.min(100, analysis.limitRatio * 100)}
                className={cn(isOverLimit && '[&_[data-slot=progress-indicator]]:bg-chart-4', decision.kind === 'protect' && '[&_[data-slot=progress-indicator]]:bg-energy')}
              />
              <span>{SUBSCRIBER_LABELS[subscriberType]} için. Tüketiminiz limitin {formatPercent(analysis.limitRatio)} seviyesinde.</span>
            </div>
          } />
        <StatTile
          label="Geçiş Eşiği (Yaklaşık)"
          value={formatUnitPrice(threshold)}
          hint={<span>Vergi hariç enerji bedeli.<InfoTip term="threshold" className="ml-1" /></span>}
        />
      </div>

      <OfferCheck annualKwh={analysis.annualKwh} thresholdTlPerKwh={threshold} isOverLimit={isOverLimit} />
    </div>
  )
}
