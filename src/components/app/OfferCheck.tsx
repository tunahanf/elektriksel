import { useState, type FormEvent } from 'react'
import { BlurFade } from '@/components/ui/blur-fade'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { compareOffer, parseOfferPrice, type OfferResult } from '@/lib/decision'
import { formatTl } from '@/lib/format'
import { cn } from '@/lib/utils'

interface OfferCheckProps {
  annualKwh: number
  thresholdTlPerKwh: number
  isOverLimit: boolean
}

function resultText({ kind, annualDiffTl }: OfferResult): { title: string; body: string } {
  if (kind === 'gain')
    return { title: 'Bu Teklif Size Kazandırır', body: `Yılda yaklaşık ${formatTl(annualDiffTl)} daha az enerji bedeli ödersiniz.` }
  if (kind === 'loss')
    return { title: 'Bu Teklif Size Kaybettirir', body: `Yılda yaklaşık ${formatTl(annualDiffTl)} daha fazla enerji bedeli ödersiniz.` }
  return { title: 'Fark Çok Küçük', body: 'Teklif, geçiş eşiğine çok yakın. Karar verirken sözleşme süresine ve erken ayrılma koşullarına bakın.' }
}

export function OfferCheck({ annualKwh, thresholdTlPerKwh, isOverLimit }: OfferCheckProps) {
  const [raw, setRaw] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const price = submitted ? parseOfferPrice(raw) : null
  const invalid = submitted && price === null
  const result = price === null ? null : compareOffer(price, thresholdTlPerKwh, annualKwh)
  const text = result && resultText(result)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Elimde Teklif Var</CardTitle>
      </CardHeader>
      <CardContent>
        {isOverLimit ? (
          <form noValidate onSubmit={submit} className="grid gap-3">
            <Label htmlFor="offer-price">Teklifteki Enerji Bedeli (TL/kWh)</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id="offer-price"
                inputMode="decimal"
                className="h-10 w-40 tabular-nums"
                placeholder="2,50"
                value={raw}
                aria-invalid={invalid}
                aria-describedby={invalid ? 'offer-price-err' : 'offer-price-hint'}
                onChange={(e) => {
                  setRaw(e.target.value)
                  setSubmitted(false)
                }}
              />
              <Button type="submit" variant="outline" size="lg" className="h-10 px-4">Karşılaştır</Button>
            </div>
            {invalid ? (
              <p id="offer-price-err" role="alert" className="text-xs text-destructive">Vergi hariç enerji bedelini yazın, örneğin 2,50.</p>
            ) : (
              <p id="offer-price-hint" className="text-xs text-muted-foreground">Vergiler ve dağıtım bedeli eklenmemiş fiyatı yazın.</p>
            )}
            <div aria-live="polite">
              {result && text && (
                <BlurFade key={`${result.kind}-${price}`} className={cn('rounded-lg border px-4 py-3', result.kind === 'gain' && 'border-saving/40 bg-saving/5', result.kind === 'loss' && 'border-chart-4/40 bg-chart-4/5')}>
                  <p className="font-semibold">{text.title}</p>
                  <p className="mt-0.5 text-sm text-muted-foreground">{text.body} Piyasa fiyatı değiştikçe bu fark da değişir.</p>
                </BlurFade>
              )}
            </div>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            Limitin altında olduğunuz için devlet destekli tarifeden ödüyorsunuz. Teklifler piyasa fiyatına göre hazırlandığından bu tarifede kalmanızı öneriyoruz ve burada bir karşılaştırma yapmıyoruz.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
