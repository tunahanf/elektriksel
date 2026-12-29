import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { FREE_CONSUMER_LIMIT_KWH, type SubscriberType } from '@/config/tariff'
import { findRegionByProvince } from '@/data/regions'
import { canChooseSupplier } from '@/lib/eligibility'
import { formatKwh } from '@/lib/format'
import type { UsageAnalysis, UsageRow } from '@/lib/usage'
import { QuoteRequestPanel } from './QuoteRequestPanel'

interface QuoteStepProps {
  province: string | null
  subscriberType: SubscriberType
  analysis: UsageAnalysis
  rows: readonly UsageRow[]
}

const BOX = 'rounded-xl border border-dashed px-5 py-6 text-sm text-muted-foreground'

/** Teklif adımı. Limitin altındakilere teklif formunu ancak kendileri isterse açar. */
export function QuoteStep({ province, subscriberType, analysis, rows }: QuoteStepProps) {
  const [openedAnyway, setOpenedAnyway] = useState(false)
  const region = province ? findRegionByProvince(province) : undefined

  if (analysis.status !== 'over' && !openedAnyway) {
    return (
      <div className={`${BOX} grid justify-items-start gap-3`}>
        <p>
          {canChooseSupplier(analysis.annualKwh)
            ? 'Yıllık limitin altında olduğunuz için şu an teklif almanıza gerek görünmüyor.'
            : `Tedarikçi seçebilmek için yıllık tüketiminizin ${formatKwh(FREE_CONSUMER_LIMIT_KWH)} sınırını aşması gerekiyor. Tüketiminizin artmasını bekliyorsanız yine de teklif isteyebilirsiniz.`}
        </p>
        <Button variant="outline" size="lg" className="h-10 px-4 text-foreground" onClick={() => setOpenedAnyway(true)}>
          Yine de Teklif E-postası Hazırla
        </Button>
      </div>
    )
  }

  if (!province || !region) {
    return (
      <a href="#basla" className={`${BOX} block hover:text-foreground`}>
        Tedarikçileri görmek için <span className="font-medium text-foreground underline underline-offset-4">yukarıdan ilinizi seçin</span>.
      </a>
    )
  }

  return (
    // Üst çubuk bu işarete bakar: form açılınca bütün adımlar tam boydadır.
    <div data-steps-open>
      <QuoteRequestPanel key={province} province={province} region={region} subscriberType={subscriberType} analysis={analysis} rows={rows} />
    </div>
  )
}
