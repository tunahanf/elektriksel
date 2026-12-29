import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import { formatUnitPrice } from '@/lib/format'
import type { MarketSnapshot } from '@/lib/pricing'
import type { GlossaryKey } from '@/data/glossary'
import { ChartHoverCard } from './ChartHoverCard'
import { InfoTip } from './InfoTip'

const config = {
  ptf: { label: 'TL/kWh', color: 'var(--chart-1)' },
} satisfies ChartConfig

const MONTH = new Intl.DateTimeFormat('tr-TR', { month: 'long' })
const PERIOD = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })

interface MarketPriceCardProps {
  market: MarketSnapshot
  /** Vergi hariç geçiş eşiği, TL/kWh. */
  threshold: number
}

function PriceRow({ label, value, emphasis, term }: { label: string; value: string; emphasis?: boolean; term?: GlossaryKey }) {
  return (
    <div className="flex flex-1 items-center justify-between gap-4 py-3">
      <p className="text-sm font-medium">
        {label}
        {term && <InfoTip term={term} className="ml-1 -mt-0.5" />}
      </p>
      <p className={emphasis ? 'shrink-0 whitespace-nowrap text-lg font-semibold text-saving tabular-nums' : 'shrink-0 whitespace-nowrap text-lg font-semibold tabular-nums'}>{value}</p>
    </div>
  )
}

export function MarketPriceCard({ market, threshold }: MarketPriceCardProps) {
  const data = market.monthly.map((m) => ({
    label: MONTH.format(new Date(`${m.month}-01T12:00:00Z`)),
    ptf: Math.round(m.ptfTlMwh) / 1000,
  }))

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">Geçiş Eşiği Nasıl Oluşuyor?</CardTitle>
          <Badge variant="secondary">Elektrik Borsası Verisi</Badge>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
        <div className="flex flex-col divide-y">
          <PriceRow label="Piyasa Takas Fiyatı" term="ptf" value={formatUnitPrice(market.ptfAnnualAvgTlMwh / 1000)} />
          <PriceRow label="Yenilenebilir Enerji Destek Maliyeti" term="support" value={formatUnitPrice(market.supportAnnualAvgTlMwh / 1000)} />
          <PriceRow label="Geçiş Eşiği (Yaklaşık)" term="threshold" value={formatUnitPrice(threshold)} emphasis />
        </div>
        <div>
          <p className="mb-2 text-xs text-muted-foreground">Aylık Toptan Fiyat (TL/kWh)</p>
          <ChartContainer config={config} className="aspect-auto h-44 w-full">
            <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="ptf-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-ptf)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--color-ptf)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" interval="equidistantPreserveStart" tickLine={false} axisLine={false} tickMargin={6} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} width={32} fontSize={11} tickFormatter={(v: number) => v.toLocaleString('tr-TR')} />
              <ChartTooltip
                cursor={false}
                content={({ active, payload }) => {
                  const point = payload?.[0]?.payload as (typeof data)[number] | undefined
                  if (!active || !point) return null
                  return <ChartHoverCard title={point.label} value={formatUnitPrice(point.ptf)} />
                }}
              />
              <Area dataKey="ptf" type="monotone" stroke="var(--color-ptf)" strokeWidth={2} fill="url(#ptf-fill)" />
            </AreaChart>
          </ChartContainer>
        </div>
        <p className="flex items-start gap-1 text-xs text-muted-foreground md:col-span-2">
          <span>
            {PERIOD.format(new Date(`${market.monthly[0].month}-01T12:00:00Z`))} ile {PERIOD.format(new Date(`${market.monthly.at(-1)?.month}-01T12:00:00Z`))} arasındaki 12 ayın ortalamasıdır. Geçiş eşiği yaklaşıktır, vergiler ve dağıtım bedeli dahil değildir.
          </span>
          <InfoTip term="assumptions" className="-mt-0.5" />
        </p>
      </CardContent>
    </Card>
  )
}
