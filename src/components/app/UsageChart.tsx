import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import { formatKwh } from '@/lib/format'
import type { UsageRow } from '@/lib/usage'
import { ChartHoverCard } from './ChartHoverCard'

const axisFormat = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })

const config = {
  kwh: { label: 'Tüketim (kWh)', color: 'var(--chart-1)' },
} satisfies ChartConfig

const barColor = (kwh: number, monthlyShare: number) => (kwh > monthlyShare ? 'var(--energy)' : 'var(--color-kwh)')

function shareNote(kwh: number, monthlyShare: number) {
  const diff = Math.round(kwh - monthlyShare)
  if (diff === 0) return 'Aylık limit payıyla aynı'
  return diff > 0 ? `Aylık limit payının ${formatKwh(diff)} üzerinde` : `Aylık limit payının ${formatKwh(-diff)} altında`
}

export function UsageChart({ rows, monthlyShare }: { rows: readonly UsageRow[]; monthlyShare: number }) {
  return (
    <ChartContainer config={config} className="aspect-auto h-64 w-full">
      <BarChart data={[...rows]} margin={{ top: 16, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" interval="equidistantPreserveStart" tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width="auto" tickFormatter={(v: number) => axisFormat.format(v)} />
        <ChartTooltip
          cursor={false}
          content={({ active, payload }) => {
            const row = payload?.[0]?.payload as UsageRow | undefined
            if (!active || !row) return null
            return (
              <ChartHoverCard
                title={row.label}
                value={formatKwh(row.kwh)}
                note={shareNote(row.kwh, monthlyShare)}
                noteColor={barColor(row.kwh, monthlyShare)}
              />
            )
          }}
        />
        <Bar dataKey="kwh" radius={[6, 6, 0, 0]} maxBarSize={40}>
          {rows.map((r, i) => (
            <Cell key={i} fill={barColor(r.kwh, monthlyShare)} />
          ))}
        </Bar>
        <ReferenceLine y={monthlyShare} stroke="var(--chart-4)" strokeDasharray="4 4" />
      </BarChart>
    </ChartContainer>
  )
}
