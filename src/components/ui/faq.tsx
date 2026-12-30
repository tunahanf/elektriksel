/*
 * Rare UI "Faq" bileşeninden uyarlandı: https://rareui.com
 * Copyright (c) 2026 Swami Malode
 * MIT + Commons Clause + Attribution, tam metin: licenses/rare-ui.txt
 */
import { Fragment, useId, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, type Transition } from 'motion/react'
import { cn } from '@/lib/utils'

const SEND: Transition = { type: 'spring', visualDuration: 0.42, bounce: 0.28 }
const SHIFT: Transition = { type: 'spring', visualDuration: 0.4, bounce: 0.1 }
const LEAVE: Transition = { duration: 0.16, ease: [0.4, 0, 1, 1] }
const INSTANT: Transition = { duration: 0 }

const QUESTION = '[data-slot="faq-question"]'
const KEY_STEPS: Record<string, (index: number, last: number) => number> = {
  ArrowDown: (index) => index + 1,
  ArrowUp: (index) => index - 1,
  Home: () => 0,
  End: (_, last) => last,
}

export interface FaqItem {
  /** HTML kimliğinde kullanılır, boşluk içeremez. */
  id: string
  question: string
  answer: ReactNode
}

interface BubbleProps {
  item: FaqItem
  ids: { question: string; answer: string }
  open: boolean
  openId: string | null
  reduced: boolean
}

function Question({ item, ids, open, openId, reduced, onToggle }: BubbleProps & { onToggle: () => void }) {
  return (
    <h3 className="flex max-w-[85%] self-start">
      <motion.button
        id={ids.question}
        type="button"
        data-slot="faq-question"
        aria-expanded={open}
        aria-controls={open ? ids.answer : undefined}
        onClick={onToggle}
        // Bir cevap açılınca bütün sorular yeniden ölçülür, alttakiler kayarak yer açar.
        layout="position"
        layoutDependency={openId}
        transition={reduced ? INSTANT : SHIFT}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        className={cn(
          'min-h-11 cursor-pointer rounded-[18px] rounded-bl-[6px] border px-4 py-2.5 text-left text-base font-medium outline-none transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-primary',
          open ? 'border-primary/30 bg-secondary' : 'bg-card shadow-[0_1px_2px_rgb(20_40_79/0.05)] hover:bg-secondary',
        )}
      >
        {item.question}
      </motion.button>
    </h3>
  )
}

function Answer({ item, ids, open, openId, reduced, avatar }: BubbleProps & { avatar?: ReactNode }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {open && (
        <motion.div
          key="answer"
          data-slot="faq-answer"
          layout="position"
          layoutDependency={openId}
          initial={{ opacity: 0, scale: 0.6, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, transition: reduced ? INSTANT : LEAVE }}
          transition={reduced ? INSTANT : SEND}
          style={{ originX: 1, originY: 1 }}
          className="flex items-end justify-end gap-2"
        >
          <div
            id={ids.answer}
            role="region"
            aria-labelledby={ids.question}
            className="max-w-[85%] rounded-[18px] rounded-br-[6px] bg-primary px-4 py-3 text-base leading-relaxed text-primary-foreground"
          >
            {item.answer}
          </div>
          {avatar != null && (
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-energy">
              {avatar}
            </span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface FaqProps extends ComponentProps<'div'> {
  items: readonly FaqItem[]
  avatar?: ReactNode
}

/** Soruları soldan, açılan cevabı sağdan gelen mesaj baloncukları olarak gösterir. */
export function Faq({ items, avatar, className, ...props }: FaqProps) {
  const reduced = useReducedMotion() ?? false
  const uid = useId()
  const [openId, setOpenId] = useState<string | null>(null)

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = KEY_STEPS[event.key]
    const target = event.target as HTMLElement
    if (!step || !target.matches(QUESTION)) return

    const questions = [...event.currentTarget.querySelectorAll<HTMLElement>(QUESTION)]
    const next = step(questions.indexOf(target), questions.length - 1)
    event.preventDefault()
    questions[(next + questions.length) % questions.length]?.focus()
  }

  return (
    <div data-slot="faq" onKeyDown={onKeyDown} className={cn('relative flex w-full flex-col gap-3', className)} {...props}>
      {items.map((item) => {
        const bubble = {
          item,
          ids: { question: `${uid}-${item.id}-question`, answer: `${uid}-${item.id}-answer` },
          open: openId === item.id,
          openId,
          reduced,
        }
        return (
          <Fragment key={item.id}>
            <Question {...bubble} onToggle={() => setOpenId(openId === item.id ? null : item.id)} />
            <Answer {...bubble} avatar={avatar} />
          </Fragment>
        )
      })}
    </div>
  )
}
