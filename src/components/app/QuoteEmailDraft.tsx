import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Mail, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { BlurFade } from '@/components/ui/blur-fade'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { copyText, copyWithTables } from '@/lib/clipboard'
import { emailHtml, mailtoHref, type EmailDraft } from '@/lib/emailDraft'
import { cn } from '@/lib/utils'
import { EmailPreview } from './EmailPreview'
import { OfficialPlatformNote } from './OfficialPlatformNote'

interface QuoteEmailDraftProps {
  draft: EmailDraft
  supplierNames: readonly string[]
  onReset: () => void
}

type Part = 'subject' | 'body'

export function QuoteEmailDraft({ draft, supplierNames, onReset }: QuoteEmailDraftProps) {
  const [copied, setCopied] = useState<Part | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  // Form kaybolup yerine e-posta geldiğinde kullanıcı sonucun başını görür, klavye odağı da oraya gider.
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
    heading.current?.scrollIntoView({ block: 'start' })
  }, [])

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(null), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  const copy = async (part: Part) => {
    try {
      await (part === 'subject' ? copyText(draft.subject) : copyWithTables(emailHtml(draft), draft.body))
      setCopied(part)
      toast.success(part === 'subject' ? 'Konu panoya kopyalandı.' : 'E-posta panoya kopyalandı.')
    } catch {
      toast.error('Kopyalanamadı. Metni seçip elle kopyalayabilirsiniz.')
    }
  }

  return (
    <BlurFade>
      <Card>
        <CardContent className="grid gap-5 pt-1">
          <div className="flex items-start gap-3">
            <MailCheck aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-saving" />
            <div>
              <h3 ref={heading} tabIndex={-1} className="scroll-mt-24 text-lg font-semibold outline-none">Teklif E-postanız Hazır</h3>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Kopyalayıp Gmail ya da Outlook gibi bir uygulamaya yapıştırdığınızda tablolar korunur.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            <span className="text-muted-foreground">Gönderilecek Tedarikçiler:</span>
            {supplierNames.map((name) => (
              <Badge key={name} variant="secondary">{name}</Badge>
            ))}
          </div>

          <div className="grid gap-2">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Button size="lg" onClick={() => copy('body')} className="h-11 bg-energy px-5 text-energy-foreground hover:bg-energy/90">
                {copied === 'body' ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied === 'body' ? 'Kopyalandı' : 'E-postayı Kopyala'}
              </Button>
              <a href={mailtoHref(draft)} className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-11 px-5')}>
                <Mail className="size-4" /> E-posta Uygulamasında Aç
              </a>
              <Button variant="ghost" size="lg" onClick={onReset} className="h-11 sm:ml-auto">
                Yeni Talep Oluştur
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">E-posta uygulamasında doğrudan açarsanız tablolar düz liste olarak gelir.</p>
          </div>

          <div className="overflow-hidden rounded-xl border">
            <div className="flex items-center justify-between gap-3 border-b bg-muted/50 py-2 pr-2 pl-4 text-sm">
              <p className="min-w-0">
                <span className="text-muted-foreground">Konu: </span>
                <span className="font-medium">{draft.subject}</span>
              </p>
              <Button variant="ghost" size="icon-lg" aria-label="Konuyu Kopyala" title="Konuyu Kopyala" onClick={() => copy('subject')} className="size-11 shrink-0">
                {copied === 'subject' ? <Check className="size-4" /> : <Copy className="size-4" />}
              </Button>
            </div>
            <EmailPreview blocks={draft.blocks} />
          </div>

          <OfficialPlatformNote />
        </CardContent>
      </Card>
    </BlurFade>
  )
}
