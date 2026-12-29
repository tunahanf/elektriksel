interface ChartHoverCardProps {
  title: string
  value: string
  note?: string
  /** Notun önündeki noktanın rengi; grafikteki çubukla aynı olmalı. */
  noteColor?: string
}

/** Grafiklerin üzerine gelince açılan kart: dönem, büyük değer ve isteğe bağlı tek satır açıklama. */
export function ChartHoverCard({ title, value, note, noteColor }: ChartHoverCardProps) {
  return (
    <div className="rounded-lg border bg-popover px-3 py-2.5 whitespace-nowrap text-popover-foreground shadow-md">
      <p className="text-xs text-muted-foreground">{title}</p>
      <p className="mt-0.5 text-base leading-tight font-semibold tabular-nums">{value}</p>
      {note && (
        <p className="mt-2 flex items-center gap-1.5 border-t pt-2 text-xs text-muted-foreground tabular-nums">
          <span aria-hidden className="size-2 shrink-0 rounded-sm" style={{ backgroundColor: noteColor }} />
          {note}
        </p>
      )}
    </div>
  )
}
