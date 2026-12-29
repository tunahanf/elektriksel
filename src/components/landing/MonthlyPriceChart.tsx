import { useState } from 'react'
import { formatUnitPrice } from '@/lib/format'
import type { MarketSnapshot } from '@/lib/pricing'
import { cn } from '@/lib/utils'

const LONG = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric' })
const SHORT = new Intl.DateTimeFormat('tr-TR', { month: 'short' })

/** Koyu zeminde renk körlüğü ve karşıtlık denetiminden geçen çift. */
const SERIES = [
  { key: 'ptf', label: 'Piyasa Takas Fiyatı', color: 'bg-[#c98500]' },
  { key: 'support', label: 'Yenilenebilir Enerji Destek Maliyeti', color: 'bg-[#3987e5]' },
] as const

export function MonthlyPriceChart({ monthly }: { monthly: MarketSnapshot['monthly'] }) {
  const rows = monthly.map((m) => ({ date: new Date(`${m.month}-01T12:00:00Z`), ptf: m.ptfTlMwh / 1000, support: m.supportTlMwh / 1000 }))
  const max = Math.max(...rows.map((r) => r.ptf + r.support))
  const [active, setActive] = useState(rows.length - 1)
  const current = rows[active]

  return (
    <figure>
      <figcaption>
        <p className="font-medium">{LONG.format(current.date)}</p>
        <dl className="mt-2 grid gap-1.5 text-sm">
          {SERIES.map((s) => (
            <div key={s.key} className="flex items-center gap-2">
              <span className={cn('size-2.5 shrink-0 rounded-sm', s.color)} />
              <dt className="text-white/75">{s.label}</dt>
              <dd className="ml-auto shrink-0 font-medium tabular-nums">{formatUnitPrice(current[s.key])}</dd>
            </div>
          ))}
        </dl>
      </figcaption>
      <div className="mt-4 grid h-40 grid-cols-12 border-b border-white/20">
        {rows.map((row, i) => (
          <button
            key={row.date.toISOString()}
            type="button"
            aria-label={`${LONG.format(row.date)}: ${SERIES.map((s) => `${s.label} ${formatUnitPrice(row[s.key])}`).join(', ')}`}
            aria-pressed={i === active}
            onPointerEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className={cn('flex h-full cursor-pointer flex-col justify-end gap-0.5 rounded-t-md px-[15%] outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-energy', i !== active && 'opacity-75')}
          >
            <span className="rounded-t-sm bg-[#3987e5]" style={{ height: `${(row.support / max) * 96}%` }} />
            <span className="bg-[#c98500]" style={{ height: `${(row.ptf / max) * 96}%` }} />
          </button>
        ))}
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-12 text-center text-xs text-white/70">
        {rows.map((row, i) => (
          <span key={row.date.toISOString()} className={cn(i % 2 === 1 && 'max-sm:invisible')}>{SHORT.format(row.date)}</span>
        ))}
      </div>
    </figure>
  )
}
