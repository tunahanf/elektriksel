import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import type { SubscriberType } from '@/config/tariff'
import type { Region } from '@/data/regions'
import { getAlternativeSuppliers, getIncumbentSuppliers } from '@/data/suppliers'
import { buildQuoteEmail } from '@/lib/emailDraft'
import { submitQuoteRequest, type Contact } from '@/lib/quote'
import type { UsageAnalysis, UsageRow } from '@/lib/usage'
import { ContactForm } from './ContactForm'
import { OfficialPlatformNote } from './OfficialPlatformNote'
import { QuoteEmailDraft } from './QuoteEmailDraft'
import { SupplierPicker } from './SupplierPicker'

interface QuoteRequestPanelProps {
  province: string
  region: Region
  subscriberType: SubscriberType
  analysis: UsageAnalysis
  rows: readonly UsageRow[]
}

export function QuoteRequestPanel({ province, region, subscriberType, analysis, rows }: QuoteRequestPanelProps) {
  const { nearby, others } = getAlternativeSuppliers(region.id, province)
  const suppliers = [...nearby, ...others]
  const incumbents = getIncumbentSuppliers(province)
  // İstanbul'da yakaya göre iki şirket olabilir: "CK Boğaziçi (Avrupa Yakası) veya Enerjisa… (Anadolu Yakası)"
  const incumbentName =
    incumbents.length > 1
      ? incumbents.map((s) => (s.highlight && !s.name.includes(s.highlight) ? `${s.name} (${s.highlight})` : s.name)).join(' veya ')
      : incumbents[0]?.name
  const [selected, setSelected] = useState<string[]>(() => nearby.map((s) => s.id))
  // E-posta değil iletişim bilgisi saklanır; tüketim sonradan değişirse metin güncel kalır.
  const [submittedContact, setSubmittedContact] = useState<Contact | null>(null)

  const submit = async (contact: Contact) => {
    try {
      await submitQuoteRequest({
        province,
        regionId: region.id,
        subscriberType,
        supplierIds: selected,
        contact,
        usage: {
          annualKwh: analysis.annualKwh,
          monthlyAvgKwh: analysis.monthlyAvgKwh,
          status: analysis.status,
          isAnnualized: analysis.isAnnualized,
        },
      })
      setSubmittedContact(contact)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Bir hata oluştu.')
    }
  }

  if (submittedContact) {
    const draft = buildQuoteEmail({ province, regionName: region.name, subscriberType, incumbentName, rows, analysis, contact: submittedContact })
    const supplierNames = suppliers.filter((sup) => selected.includes(sup.id)).map((sup) => sup.name)
    return <QuoteEmailDraft draft={draft} supplierNames={supplierNames} onReset={() => setSubmittedContact(null)} />
  }

  return (
    <Card>
      <CardContent className="grid gap-6 pt-1">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <MapPin className="size-4 text-muted-foreground" />
          <span className="font-medium">{province}</span>
          <Badge variant="secondary">{region.name} Bölgesi</Badge>
          {incumbentName && <span className="text-muted-foreground">· Mevcut Tedarikçiniz: {incumbentName}</span>}
        </div>

        {suppliers.length > 0 ? (
          <SupplierPicker nearby={nearby} others={others} selected={selected} onChange={setSelected} />
        ) : (
          <p className="text-sm text-muted-foreground">Bu bölge için tedarikçi listemiz hazırlanıyor.</p>
        )}

        <Separator />

        <ContactForm
          disabled={selected.length === 0}
          submitLabel={selected.length > 0 ? 'Teklif E-postası Hazırla' : 'En Az Bir Tedarikçi Seçin'}
          onSubmit={submit}
        />

        <OfficialPlatformNote />
      </CardContent>
    </Card>
  )
}
