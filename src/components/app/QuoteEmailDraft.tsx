import { useState } from 'react'
import { Check, Copy, Mail, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { mailtoHref, type EmailDraft } from '@/lib/emailDraft'
import { cn } from '@/lib/utils'
import { OfficialPlatformNote } from './OfficialPlatformNote'

interface QuoteEmailDraftProps {
  draft: EmailDraft
  supplierNames: readonly string[]
  onReset: () => void
}

export function QuoteEmailDraft({ draft, supplierNames, onReset }: QuoteEmailDraftProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Konu: ${draft.subject}\n\n${draft.body}`)
      setCopied(true)
      toast.success('E-posta panoya kopyalandı.')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Kopyalanamadı. Metni seçip elle kopyalayabilirsiniz.')
    }
  }

  return (
    <Card>
      <CardContent className="grid gap-5 pt-1">
        <div className="flex items-start gap-3">
          <MailCheck className="mt-0.5 size-6 shrink-0 text-saving" />
          <div>
            <h3 className="text-lg font-semibold">Teklif E-postanız Hazır</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Bilgilerinizle doldurulmuş e-postayı kopyalayıp seçtiğiniz tedarikçilere gönderebilirsiniz.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-muted-foreground">Gönderilecek tedarikçiler:</span>
          {supplierNames.map((name) => (
            <Badge key={name} variant="secondary">{name}</Badge>
          ))}
        </div>

        <div className="overflow-hidden rounded-xl border">
          <div className="border-b bg-muted/50 px-4 py-2.5 text-sm">
            <span className="text-muted-foreground">Konu: </span>
            <span className="font-medium">{draft.subject}</span>
          </div>
          <pre className="max-h-96 overflow-y-auto px-4 py-3 font-sans text-sm leading-relaxed whitespace-pre-wrap">{draft.body}</pre>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button size="lg" onClick={copy} className="h-11 bg-energy px-5 text-energy-foreground hover:bg-energy/90">
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? 'Kopyalandı' : 'E-postayı kopyala'}
          </Button>
          <a href={mailtoHref(draft)} className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-5')}>
            <Mail className="size-4" /> E-posta uygulamasında aç
          </a>
          <Button variant="ghost" size="lg" onClick={onReset} className="h-11 sm:ml-auto">
            Yeni talep oluştur
          </Button>
        </div>

        <OfficialPlatformNote />
      </CardContent>
    </Card>
  )
}
