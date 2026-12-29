import { useMemo, useState } from 'react'
import { SignatureLink } from '@/components/SignatureLink'
import { Card, CardContent } from '@/components/ui/card'
import { Toaster } from '@/components/ui/sonner'
import type { SubscriberType } from '@/config/tariff'
import { readPrefill } from '@/lib/route'
import { analyzeSource, sourceRows, type UsageSource } from '@/lib/usageSource'
import { ProfileFields } from '@/components/app/ProfileFields'
import { QuoteStep } from '@/components/app/QuoteStep'
import { StepSection } from '@/components/app/StepSection'
import { UsageAnalysisView } from '@/components/app/UsageAnalysisView'
import { UsageInput } from '@/components/app/UsageInput'
import { useStepProgress } from '@/components/app/useStepProgress'

export default function App() {
  /** Tanıtım sayfasında yazılan tüketim, tekrar sorulmadan buraya gelir. */
  const [prefill] = useState(() => readPrefill(window.location.hash))
  const [province, setProvince] = useState<string | null>(null)
  const [subscriberType, setSubscriberType] = useState<SubscriberType>(prefill?.subscriberType ?? 'mesken')
  const [source, setSource] = useState<UsageSource>(prefill ? { kind: 'annual', kwh: prefill.kwh } : { kind: 'none' })

  const rows = sourceRows(source)
  const analysis = useMemo(() => analyzeSource(source, subscriberType), [source, subscriberType])
  const step = useStepProgress({ province, subscriberType, source })

  return (
    <>
      <main className="mx-auto grid max-w-5xl gap-14 overflow-x-clip px-5 pt-28 pb-10">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Tedarikçimi Değiştirmeli Miyim?
          </h1>
          <p className="mt-3 max-w-prose text-muted-foreground">Yıllık tüketiminizi yazın, size en uygun yolu gerekçesiyle söyleyelim.</p>
        </div>

        <StepSection id="basla" step={1} current={step} title="Tüketim Bilgileriniz">
          <Card>
            <CardContent className="grid gap-6 pt-1">
              <ProfileFields
                province={province}
                subscriberType={subscriberType}
                onProvinceChange={setProvince}
                onSubscriberTypeChange={setSubscriberType}
              />
              <UsageInput initialAnnualKwh={prefill?.kwh} onChange={setSource} onSubscriberTypeChange={setSubscriberType} />
            </CardContent>
          </Card>
        </StepSection>

        <StepSection id="degistirmeli-miyim" step={2} current={step} title="Değiştirmeli Miyim?" disabled={!analysis}>
          {analysis ? (
            <UsageAnalysisView rows={rows} analysis={analysis} subscriberType={subscriberType} />
          ) : (
            <p className="rounded-xl border border-dashed px-5 py-6 text-sm text-muted-foreground">Tüketiminizi girdiğinizde cevabınız burada görünür.</p>
          )}
        </StepSection>

        <StepSection id="teklif" step={3} current={step} title="Teklif Alın" disabled={!analysis} isLast>
          {analysis && <QuoteStep province={province} subscriberType={subscriberType} analysis={analysis} rows={rows} />}
        </StepSection>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-5 py-6 text-xs text-muted-foreground">
          <p className="text-muted-foreground/80">Elektriksel bir tedarikçi değildir. Teklif e-postanızı hazırlar, göndermeyi siz yaparsınız.</p>
          <SignatureLink />
        </div>
      </footer>
      <Toaster position="top-center" />
    </>
  )
}
