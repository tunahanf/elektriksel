import { useMemo, useState } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { CheckIcon, ChevronDownIcon } from 'lucide-react'
import { ALL_PROVINCES } from '@/data/regions'
import { searchTr } from '@/lib/search'

interface ProvinceComboboxProps {
  id: string
  value: string | null
  onValueChange: (province: string) => void
}

/** Yazarak aranabilen il seçimi. Türkçe harflerde (İ, Ç, Ş, Ğ…) doğru eşleşir. */
export function ProvinceCombobox({ id, value, onValueChange }: ProvinceComboboxProps) {
  const [query, setQuery] = useState('')
  // Seçili il kutuda yazılıyken tüm listeyi göster; kullanıcı yazmaya başlayınca süz.
  const items = useMemo(() => (query === value ? ALL_PROVINCES : searchTr(ALL_PROVINCES, query)), [query, value])

  return (
    <Combobox.Root
      items={items}
      filter={null}
      value={value}
      onValueChange={(v) => v && onValueChange(v as string)}
      onInputValueChange={setQuery}
      autoHighlight
    >
      <div className="relative">
        <Combobox.Input
          id={id}
          placeholder="İlinizi yazın ya da seçin"
          className="h-10 w-full rounded-lg border border-input bg-transparent pr-9 pl-2.5 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <Combobox.Trigger
          aria-label="İl listesini aç"
          className="absolute inset-y-0 right-0 grid w-9 place-items-center rounded-r-lg text-muted-foreground outline-none hover:text-foreground"
        >
          <ChevronDownIcon className="size-4" />
        </Combobox.Trigger>
      </div>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={4} className="isolate z-50">
          <Combobox.Popup className="max-h-72 w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <Combobox.Empty className="px-2 py-3 text-sm text-muted-foreground empty:hidden">Bu isimde il bulunamadı.</Combobox.Empty>
            <Combobox.List>
              {(province: string) => (
                <Combobox.Item
                  key={province}
                  value={province}
                  className="relative flex cursor-default items-center rounded-md py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  {province}
                  <Combobox.ItemIndicator className="absolute right-2 flex size-4 items-center justify-center">
                    <CheckIcon className="size-4" />
                  </Combobox.ItemIndicator>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}
