import { useMemo, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { Card, CardContent } from '@/components/ui/card'
import { Toaster } from '@/components/ui/sonner'
import type { SubscriberType } from '@/config/tariff'
import { readPrefill } from '@/lib/route'
import { analyzeSource, sourceRows, type UsageSource } from '@/lib/usageSource'
import { ProfileFields } from '@/components/app/ProfileFields'
import { QuoteStep } from '@/components/app/QuoteStep'
import { SiteHeader } from '@/components/app/SiteHeader'
import { StepSection } from '@/components/app/StepSection'
import { UsageAnalysisView } from '@/components/app/UsageAnalysisView'
import { UsageInput } from '@/components/app/UsageInput'

export default function App() {
  /** Tanıtım sayfasında yazılan tüketim, tekrar sorulmadan buraya gelir. */
  const [prefill] = useState(() => readPrefill(window.location.hash))
  const [province, setProvince] = useState<string | null>(null)
  const [subscriberType, setSubscriberType] = useState<SubscriberType>(prefill?.subscriberType ?? 'mesken')
  const [source, setSource] = useState<UsageSource>(prefill ? { kind: 'annual', kwh: prefill.kwh } : { kind: 'none' })

  const rows = sourceRows(source)
  const analysis = useMemo(() => analyzeSource(source, subscriberType), [source, subscriberType])

  return (
    <MotionConfig reducedMotion="user">
      <SiteHeader />
      <main className="mx-auto grid max-w-5xl gap-14 px-5 py-10">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Tedarikçimi <span className="font-serif text-[1.15em] font-normal italic">Değiştirmeli Miyim?</span>
          </h1>
          <p className="mt-3 max-w-prose text-muted-foreground">Yıllık tüketiminizi yazın, size en uygun yolu gerekçesiyle söyleyelim.</p>
        </div>

        <StepSection id="basla" step={1} title="Tüketim Bilgileriniz">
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

        <StepSection id="degistirmeli-miyim" step={2} title="Değiştirmeli Miyim?" disabled={!analysis}>
          {analysis ? (
            <UsageAnalysisView rows={rows} analysis={analysis} subscriberType={subscriberType} />
          ) : (
            <p className="rounded-xl border border-dashed px-5 py-6 text-sm text-muted-foreground">Tüketiminizi girdiğinizde cevabınız burada görünür.</p>
          )}
        </StepSection>

        <StepSection id="teklif" step={3} title="Teklif Alın" disabled={!analysis}>
          {analysis && <QuoteStep province={province} subscriberType={subscriberType} analysis={analysis} rows={rows} />}
        </StepSection>
      </main>
      <footer className="border-t">
        <p className="mx-auto max-w-5xl px-5 py-6 text-xs text-muted-foreground">
          Elektriksel bir tedarikçi değildir. Teklif e-postanızı hazırlar, göndermeyi siz yaparsınız.
        </p>
      </footer>
      <Toaster position="top-center" />
    </MotionConfig>
  )
}
