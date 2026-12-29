import { useState } from 'react'
import { BorderBeam } from '@/components/ui/border-beam'
import { Input } from '@/components/ui/input'
import { InteractiveHoverLink } from '@/components/ui/interactive-hover-button'
import { Label } from '@/components/ui/label'
import type { SubscriberType } from '@/config/tariff'
import type { DecisionKind } from '@/lib/decision'
import { formatKwh } from '@/lib/format'
import { quickAnswer, type QuickAnswer } from '@/lib/quickAnswer'
import { calculatorHref } from '@/lib/route'
import { cn } from '@/lib/utils'
import { SubscriberToggle } from './SubscriberToggle'

/** İlk açılışta hesaplayıcının ne yaptığını gösteren örnek. */
const EXAMPLE = '2.400'

const BAR_COLOR: Record<DecisionKind, string> = {
  stay: 'bg-saving',
  protect: 'bg-energy',
  reduce: 'bg-chart-4',
  collect: 'bg-chart-4',
}

export function QuickCalculator() {
  const [type, setType] = useState<SubscriberType>('mesken')
  const [raw, setRaw] = useState(EXAMPLE)
  const [touched, setTouched] = useState(false)
  const answer = quickAnswer(raw, type)
  const invalid = answer.kind === 'invalid'

  return (
    <div className="relative grid w-full max-w-md gap-5 rounded-3xl bg-card p-5 text-left shadow-[0_30px_70px_-25px_rgb(10_25_60/0.6)] sm:p-6">
      <SubscriberToggle name="hero-tur" value={type} onChange={(next) => { setType(next); setTouched(true) }} />

      <div className="grid gap-2">
        <Label htmlFor="hero-kwh">Yıllık Elektrik Tüketiminiz</Label>
        <div className="relative">
          <Input
            id="hero-kwh"
            inputMode="decimal"
            autoComplete="off"
            value={raw}
            aria-invalid={invalid}
            aria-describedby="hero-kwh-hint"
            onChange={(e) => { setRaw(e.target.value); setTouched(true) }}
            className="h-14 rounded-xl pr-16 pl-4 text-2xl font-semibold tabular-nums md:text-2xl"
          />
          <span className="pointer-events-none absolute inset-y-0 right-4 grid place-items-center text-muted-foreground">kWh</span>
        </div>
        {invalid ? (
          <p key="error" id="hero-kwh-hint" role="alert" className="text-sm text-destructive">Tüketiminizi kilovatsaat olarak yazın, örneğin 3.200.</p>
        ) : (
          <p key="hint" id="hero-kwh-hint" className="text-sm text-muted-foreground">
            {touched ? 'Son 12 faturanızdaki tüketimin toplamını yazın.' : 'Bu bir örnek. Kendi tüketiminizi yazıp cevabınızı görün.'}
          </p>
        )}
      </div>

      <div aria-live="polite" className="min-h-28 rounded-2xl bg-muted p-4">
        <Answer answer={answer} />
      </div>

      <InteractiveHoverLink
        href={calculatorHref(type, touched && answer.kind === 'answer' ? answer.kwh : null)}
        className="h-12"
      >
        {touched && answer.kind === 'answer' ? 'Gerekçesini Gör' : 'Hesaplamaya Başla'}
      </InteractiveHoverLink>
      <BorderBeam size={200} duration={10} borderWidth={2} />
    </div>
  )
}

function Answer({ answer }: { answer: QuickAnswer }) {
  if (answer.kind !== 'answer') return <p className="text-sm text-muted-foreground">Tüketiminizi yazdığınızda cevabınız burada görünür.</p>
  return (
    <>
      <p className="text-xl leading-snug font-semibold tracking-tight text-balance">{answer.title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{answer.summary}</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-border">
        <div className={cn('h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none', BAR_COLOR[answer.decision])} style={{ width: `${Math.min(100, answer.ratio * 100)}%` }} />
      </div>
      <p className="mt-2 text-right text-xs text-muted-foreground">Yıllık limit {formatKwh(answer.limitKwh)}</p>
    </>
  )
}
