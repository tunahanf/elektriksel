import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { supplierLocation, type Supplier } from '@/data/suppliers'
import { cn } from '@/lib/utils'

interface SupplierPickerProps {
  nearby: readonly Supplier[]
  others: readonly Supplier[]
  selected: readonly string[]
  onChange: (ids: string[]) => void
}

interface SupplierListProps {
  suppliers: readonly Supplier[]
  selected: readonly string[]
  onToggle: (id: string, checked: boolean) => void
  /** Diğer illerdeki şirketlerde il ve bölge bilgisini göster. */
  showLocation?: boolean
}

function SupplierList({ suppliers, selected, onToggle, showLocation = false }: SupplierListProps) {
  return (
    <ul className={cn('grid gap-2 sm:grid-cols-2', showLocation && 'auto-rows-fr')}>
      {suppliers.map((s) => {
        const checked = selected.includes(s.id)
        return (
          <li key={s.id} className={cn(showLocation && 'h-full')}>
            <label
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-lg border bg-card px-3.5 py-3 transition-colors hover:bg-muted/60',
                showLocation && 'h-full',
                checked && 'border-primary/40 bg-secondary',
              )}
            >
              <Checkbox checked={checked} onCheckedChange={(c) => onToggle(s.id, c === true)} />
              {showLocation ? (
                <span className="flex-1">
                  <span className="block text-sm font-medium">{s.name}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">{supplierLocation(s)}</span>
                </span>
              ) : (
                <>
                  <span className="flex-1 text-sm font-medium">{s.name}</span>
                  {s.highlight && <span className="text-xs text-muted-foreground">{s.highlight}</span>}
                </>
              )}
            </label>
          </li>
        )
      })}
    </ul>
  )
}

export function SupplierPicker({ nearby, others, selected, onChange }: SupplierPickerProps) {
  const [showOthers, setShowOthers] = useState(() => others.some((s) => selected.includes(s.id)))
  const visible = showOthers ? [...nearby, ...others] : nearby
  const allVisibleSelected = visible.every((s) => selected.includes(s.id))

  const toggle = (id: string, checked: boolean) => onChange(checked ? [...selected, id] : selected.filter((s) => s !== id))
  const toggleVisible = () => {
    const ids = visible.map((s) => s.id)
    onChange(allVisibleSelected ? selected.filter((id) => !ids.includes(id)) : [...new Set([...selected, ...ids])])
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{selected.length} Tedarikçi Seçili</span>
        <button type="button" className="-my-2 rounded-md py-2 font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50" onClick={toggleVisible}>
          {allVisibleSelected ? 'Seçimi Temizle' : 'Tümünü Seç'}
        </button>
      </div>

      <SupplierList suppliers={nearby} selected={selected} onToggle={toggle} />

      {others.length > 0 && (
        <div className="grid gap-3">
          <button
            type="button"
            aria-expanded={showOthers}
            onClick={() => setShowOthers((v) => !v)}
            className="flex items-center gap-1.5 justify-self-start rounded-md py-1 text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <ChevronDown className={cn('size-4 transition-transform', showOthers && 'rotate-180')} />
            Diğer İllerdeki Şirketler ({others.length})
          </button>
          {showOthers && (
            <>
              <p className="text-xs text-muted-foreground">Bu şirketler de ikili anlaşmayla bölgenize elektrik satabilir.</p>
              <SupplierList suppliers={others} selected={selected} onToggle={toggle} showLocation />
            </>
          )}
        </div>
      )}
    </div>
  )
}
