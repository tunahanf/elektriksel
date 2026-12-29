import { animate } from 'motion/react'

/** Adım çubuğunun dolması ve sayfanın kayması aynı sürede ve aynı eğriyle ilerler. */
export const STEP_SECONDS = 0.9
export const STEP_EASE = [0.65, 0, 0.35, 1] as const

const HEADER_SPACE = 96
const INTERRUPTIONS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const

/** Sayfayı bölüme yumuşakça indirir. Kullanıcı kendisi kaydırır ya da bir şeye basarsa hemen bırakır. */
export function glideDownTo(id: string): void {
  const top = document.getElementById(id)?.getBoundingClientRect().top
  if (top === undefined) return
  const from = window.scrollY
  const { scrollHeight, clientHeight } = document.documentElement
  const to = Math.min(from + top - HEADER_SPACE, scrollHeight - clientHeight)
  if (to <= from) return

  const jump = (y: number) => window.scrollTo({ top: y, behavior: 'instant' })
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    jump(to)
    return
  }
  const stopListening = new AbortController()
  const motion = animate(from, to, { duration: STEP_SECONDS, ease: STEP_EASE, onUpdate: jump, onComplete: () => stopListening.abort() })
  INTERRUPTIONS.forEach((name) =>
    window.addEventListener(name, () => { motion.stop(); stopListening.abort() }, { passive: true, signal: stopListening.signal }),
  )
}
