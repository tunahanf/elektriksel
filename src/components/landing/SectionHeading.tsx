import { cn } from '@/lib/utils'

interface SectionHeadingProps {
  id?: string
  title: string
  /** Başlığın soluk yazılan devamı. */
  faded: string
  description?: string
  className?: string
  /** Koyu zeminde açık renkler kullanılır. */
  onDark?: boolean
}

export function SectionHeading({ id, title, faded, description, className, onDark }: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', className)}>
      <h2 id={id} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title} <span className={onDark ? 'text-white/65' : 'text-muted-foreground'}>{faded}</span>
      </h2>
      {description && <p className={cn('mt-4 text-lg leading-relaxed text-pretty', onDark ? 'text-white/75' : 'text-muted-foreground')}>{description}</p>}
    </div>
  )
}
