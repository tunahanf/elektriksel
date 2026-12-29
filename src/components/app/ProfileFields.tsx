import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SUBSCRIBER_LABELS, type SubscriberType } from '@/config/tariff'
import { ProvinceCombobox } from './ProvinceCombobox'

interface ProfileFieldsProps {
  province: string | null
  subscriberType: SubscriberType
  onProvinceChange: (province: string) => void
  onSubscriberTypeChange: (type: SubscriberType) => void
}

export function ProfileFields({ province, subscriberType, onProvinceChange, onSubscriberTypeChange }: ProfileFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="grid gap-2">
        <Label htmlFor="province">İl</Label>
        <ProvinceCombobox id="province" value={province} onValueChange={onProvinceChange} />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="subscriber-type">Abone Tipi</Label>
        <Select
          value={subscriberType}
          items={SUBSCRIBER_LABELS}
          onValueChange={(v) => v && onSubscriberTypeChange(v as SubscriberType)}
        >
          <SelectTrigger id="subscriber-type" className="w-full data-[size=default]:h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(SUBSCRIBER_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
