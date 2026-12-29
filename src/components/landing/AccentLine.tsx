import { LineShadowText } from '@/components/ui/line-shadow-text'

/** Büyük başlıkların italik ve çizgili gölgeli ikinci satırı. */
export function AccentLine({ children, delay = 0 }: { children: string; delay?: number }) {
  return (
    <LineShadowText
      shadowColor="var(--energy)"
      className="font-serif text-[1.12em] font-normal tracking-normal italic"
      initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.6, ease: 'easeOut' }}
    >
      {children}
    </LineShadowText>
  )
}
