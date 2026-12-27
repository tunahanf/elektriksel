import { Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@/components/ui/popover'
import { GLOSSARY, type GlossaryKey } from '@/data/glossary'
import { cn } from '@/lib/utils'

export function InfoTip({ term, className }: { term: GlossaryKey; className?: string }) {
  const { title, body } = GLOSSARY[term]
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${title} nedir?`}
        className={cn(
          'relative inline-grid size-5 shrink-0 place-items-center rounded-full align-middle text-muted-foreground transition-colors outline-none after:absolute after:-inset-3 hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted data-popup-open:text-foreground',
          className,
        )}
      >
        <Info className="size-3.5" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 gap-1.5 p-3.5">
        <PopoverTitle className="font-semibold">{title}</PopoverTitle>
        <PopoverDescription className="leading-relaxed">{body}</PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}
