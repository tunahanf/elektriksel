import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface StepSectionProps {
  id?: string
  step: number
  title: string
  description?: string
  disabled?: boolean
  children: ReactNode
}

export function StepSection({ id, step, title, description, disabled, children }: StepSectionProps) {
  return (
    <section id={id} className={cn('scroll-mt-20 transition-opacity', disabled && 'pointer-events-none opacity-45')} aria-disabled={disabled}>
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground tabular-nums">
          {step}
        </span>
        <div>
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
      </div>
      {children}
    </section>
  )
}
