import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { SubscriberType } from '@/config/tariff'
import { MARKET, currentThreshold } from '@/lib/pricing'
import type { UsageAnalysis, UsageRow } from '@/lib/usage'
import { DecisionExplanation } from './DecisionExplanation'
import { DecisionResult } from './DecisionResult'
import { MarketPriceCard } from './MarketPriceCard'
import { UsageChart } from './UsageChart'

interface UsageAnalysisViewProps {
  rows: readonly UsageRow[]
  analysis: UsageAnalysis
  subscriberType: SubscriberType
}

export function UsageAnalysisView({ rows, analysis, subscriberType }: UsageAnalysisViewProps) {
  const threshold = currentThreshold(subscriberType)
  return (
    <div className="grid gap-4">
      <DecisionResult analysis={analysis} subscriberType={subscriberType} />

      {rows.length > 0 && (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Aylık Tüketim</CardTitle>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-sm bg-energy" /> Limit payını aşan ay</span>
              <span className="flex items-center gap-1.5"><span className="w-3 border-t-2 border-dashed border-chart-4" /> Aylık limit payı</span>
            </div>
          </CardHeader>
          <CardContent>
            <UsageChart rows={rows} monthlyShare={analysis.limitKwh / 12} />
          </CardContent>
        </Card>
      )}

      <MarketPriceCard market={MARKET} threshold={threshold} />
      <DecisionExplanation subscriberType={subscriberType} />
    </div>
  )
}
