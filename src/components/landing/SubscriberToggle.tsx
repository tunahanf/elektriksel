import type { SubscriberType } from '@/config/tariff'
import { cn } from '@/lib/utils'

const OPTIONS: readonly { value: SubscriberType; label: string }[] = [
  { value: 'mesken', label: 'Ev' },
  { value: 'ticarethane', label: 'İşyeri' },
  { value: 'sanayi', label: 'Fabrika' },
]

interface SubscriberToggleProps {
  name: string
  value: SubscriberType
  onChange: (value: SubscriberType) => void
}

export function SubscriberToggle({ name, value, onChange }: SubscriberToggleProps) {
  return (
    <fieldset className="grid grid-cols-3 rounded-full bg-muted p-1">
      <legend className="sr-only">Abone Türü</legend>
      {OPTIONS.map((option) => (
        <label
          key={option.value}
          className={cn(
            'grid min-h-10 cursor-pointer place-items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
            'has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-3 has-focus-visible:ring-primary',
          )}
        >
          <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)} className="sr-only" />
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}
