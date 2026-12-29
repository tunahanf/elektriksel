import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import type { UsageRow } from '@/lib/usage'

const axisFormat = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })

const config = {
  kwh: { label: 'Tüketim (kWh)', color: 'var(--chart-1)' },
} satisfies ChartConfig

export function UsageChart({ rows, monthlyShare }: { rows: readonly UsageRow[]; monthlyShare: number }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={[...rows]} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" interval="equidistantPreserveStart" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width="auto" tickFormatter={(v: number) => axisFormat.format(v)} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <Bar dataKey="kwh" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {rows.map((r, i) => (
            <Cell key={i} fill={r.kwh > monthlyShare ? 'var(--energy)' : 'var(--color-kwh)'} />
          ))}
        </Bar>
        <ReferenceLine y={monthlyShare} stroke="var(--chart-4)" strokeDasharray="4 4" />
      </BarChart>
    </ChartContainer>
  )
}
