import { motion } from 'motion/react'
import { STEP_EASE, STEP_SECONDS } from '@/lib/glide'
import { cn } from '@/lib/utils'
import type { Step } from './useStepProgress'

interface StepRailProps {
  step: Step
  current: Step
  isLast: boolean
}

/**
 * Adım numarası ve onu sonraki adıma bağlayan ilerleme çubuğu. Geniş ekranda adımın soluna iner;
 * telefonda yer kaplamasın diye yalnızca iki adımın arasında görünür.
 */
export function StepRail({ step, current, isLast }: StepRailProps) {
  const isCurrent = step === current
  const isReached = step <= current

  return (
    <div className={cn('pointer-events-none absolute top-0 left-0 w-8', isLast ? 'bottom-0' : '-bottom-14')}>
      <span
        data-slot="step-number"
        aria-current={isCurrent ? 'step' : undefined}
        className={cn(
          'grid size-8 place-items-center rounded-full text-sm font-semibold tabular-nums ring-1 ring-inset transition duration-300 motion-reduce:transition-none',
          isReached ? 'bg-primary text-primary-foreground ring-primary' : 'bg-card text-muted-foreground ring-border',
          // Yeni adımın numarası, çubuk ona varınca büyür.
          isCurrent && 'scale-125',
          isCurrent && step > 1 && 'delay-700',
        )}
      >
        {step}
      </span>
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-1/2 h-9 w-1 -translate-x-1/2 overflow-hidden rounded-full bg-primary/12 md:top-11 md:h-auto"
        >
          <motion.span
            data-slot="step-fill"
            className="block size-full origin-top rounded-full bg-energy"
            initial={false}
            animate={{ scaleY: step < current ? 1 : 0 }}
            transition={{ duration: STEP_SECONDS, ease: STEP_EASE }}
          />
        </span>
      )}
    </div>
  )
}
