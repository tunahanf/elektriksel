import { useReducedMotion } from 'motion/react'
import { TypingAnimation } from '@/components/ui/typing-animation'

/** Yazılırken satırlar kaymasın diye metnin tamamı görünmez olarak yer tutar; ekran okuyucu da onu okur. */
export function TypedText({ children }: { children: string }) {
  const reduceMotion = useReducedMotion()
  if (reduceMotion) return <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</p>
  return (
    <div className="mt-2 grid text-sm leading-relaxed text-muted-foreground *:col-start-1 *:row-start-1">
      <p className="opacity-0">{children}</p>
      <div aria-hidden="true" className="select-none">
        <TypingAnimation as="p" typeSpeed={28} className="leading-relaxed tracking-normal">{children}</TypingAnimation>
      </div>
    </div>
  )
}
