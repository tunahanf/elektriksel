import { motion } from 'motion/react'
import { BorderBeam } from '@/components/ui/border-beam'

const LAP_SECONDS = 3

/** Cevap değiştiğinde kartın kenarında bir tur atıp sönen ışık. Okurken dikkat dağıtmasın diye tekrarlanmaz. */
export function VerdictBeam() {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: LAP_SECONDS - 0.6, duration: 0.6 }}
    >
      <BorderBeam size={240} borderWidth={2} duration={LAP_SECONDS} transition={{ repeat: 0 }} />
    </motion.div>
  )
}
