import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { StepRail } from './StepRail'
import type { Step } from './useStepProgress'

interface StepSectionProps {
  id: string
  step: Step
  /** Kullanıcının geldiği adım. */
  current: Step
  title: string
  disabled?: boolean
  isLast?: boolean
  children: ReactNode
}

export function StepSection({ id, step, current, title, disabled = false, isLast = false, children }: StepSectionProps) {
  return (
    <section id={id} className={cn('relative scroll-mt-24 md:pl-14', disabled && 'pointer-events-none')} aria-disabled={disabled}>
      <StepRail step={step} current={current} isLast={isLast} />
      <div className={cn('transition-opacity', disabled && 'opacity-45')}>
        <h2 className="mb-4 flex min-h-8 items-center pl-11 text-xl font-semibold tracking-tight md:pl-0">{title}</h2>
        {children}
      </div>
    </section>
  )
}
