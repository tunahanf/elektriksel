import { useState } from 'react'
import { ChevronDown, Sparkles } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { SUBSCRIBER_LABELS, type SubscriberType } from '@/config/tariff'
import { SCENARIOS, type Scenario } from '@/data/sample'
import type { UsageStatus } from '@/lib/usage'
import { cn } from '@/lib/utils'

const STATUS: Record<UsageStatus, { text: string; dot: string }> = {
  safe: { text: 'Limitin altında', dot: 'bg-saving' },
  warning: { text: 'Limite yakın', dot: 'bg-energy' },
  over: { text: 'Limiti aşıyor', dot: 'bg-chart-4' },
}

const TYPES = Object.keys(SUBSCRIBER_LABELS) as SubscriberType[]

export function ScenarioMenu({ onSelect }: { onSelect: (scenario: Scenario) => void }) {
  const [open, setOpen] = useState(false)

  const pick = (scenario: Scenario) => {
    onSelect(scenario)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'data-popup-open:bg-muted')}>
        <Sparkles className="size-4 text-energy-foreground" /> Örnek Veriyle Dene
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 gap-0 p-1.5">
        {TYPES.map((type) => (
          <div key={type} className="py-1">
            <p className="px-2 pt-1 pb-1.5 text-xs font-medium text-muted-foreground">{SUBSCRIBER_LABELS[type]}</p>
            {SCENARIOS.filter((s) => s.subscriberType === type).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => pick(s)}
                className="flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                <span className="font-medium">{s.label}</span>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={cn('size-2 rounded-full', STATUS[s.expectedStatus].dot)} />
                  {STATUS[s.expectedStatus].text}
                </span>
              </button>
            ))}
          </div>
        ))}
      </PopoverContent>
    </Popover>
  )
}
