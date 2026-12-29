import { cn } from '@/lib/utils'

/** Koyu gökyüzü ile açık sayfa arasındaki kavisli geçiş. */
export function Curve({ side, className }: { side: 'top' | 'bottom'; className?: string }) {
  return (
    <svg viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true" className={cn('pointer-events-none absolute inset-x-0 h-16 w-full fill-background sm:h-28', side === 'bottom' ? '-bottom-px' : '-top-px', className)}>
      <path d={side === 'bottom' ? 'M0 100 Q720 -100 1440 100 Z' : 'M0 0 Q720 200 1440 0 Z'} />
    </svg>
  )
}
