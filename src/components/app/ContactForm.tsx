import { useState, type ComponentProps, type FormEvent } from 'react'
import { Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { contactSchema, type Contact, type ContactInput } from '@/lib/quote'

type FormValues = Omit<ContactInput, 'consent'> & { consent: boolean }
type Errors = Partial<Record<keyof FormValues, string>>

const INITIAL: FormValues = { fullName: '', phone: '', email: '', note: '', consent: false }

interface ContactFormProps {
  disabled: boolean
  submitLabel: string
  onSubmit: (contact: Contact) => Promise<void>
}

export function ContactForm({ disabled, submitLabel, onSubmit }: ContactFormProps) {
  const [values, setValues] = useState<FormValues>(INITIAL)
  const [errors, setErrors] = useState<Errors>({})
  const [pending, setPending] = useState(false)

  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((v) => ({ ...v, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const result = contactSchema.safeParse(values)
    if (!result.success) {
      const next: Errors = {}
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FormValues
        next[key] ??= issue.message
      }
      setErrors(next)
      return
    }
    setPending(true)
    try {
      await onSubmit(result.data)
    } finally {
      setPending(false)
    }
  }

  const field = (key: 'fullName' | 'phone' | 'email', label: string, props: Partial<ComponentProps<'input'>>) => (
    <div className="grid gap-2">
      <Label htmlFor={key}>{label}</Label>
      <Input
        id={key}
        className="h-10"
        value={values[key]}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${key}-err` : undefined}
        onChange={(e) => set(key, e.target.value)}
        {...props}
      />
      {errors[key] && <p id={`${key}-err`} className="text-xs text-destructive">{errors[key]}</p>}
    </div>
  )

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        {field('fullName', 'Ad Soyad', { autoComplete: 'name' })}
        {field('phone', 'Cep Telefonu', { type: 'tel', autoComplete: 'tel', placeholder: '05xx xxx xx xx' })}
        {field('email', 'E-posta', { type: 'email', autoComplete: 'email' })}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="note">Not <span className="font-normal text-muted-foreground">(İsteğe Bağlı)</span></Label>
        <Textarea id="note" rows={2} value={values.note} onChange={(e) => set('note', e.target.value)} placeholder="Örneğin, sabah aranmak isterim" />
        {errors.note && <p className="text-xs text-destructive">{errors.note}</p>}
      </div>
      <div className="grid gap-1">
        <label className="flex items-start gap-3 text-sm">
          <Checkbox className="mt-0.5" checked={values.consent === true} onCheckedChange={(c) => set('consent', c === true)} aria-invalid={!!errors.consent} />
          <span className="text-muted-foreground">
            Tüketim bilgilerimin ve iletişim bilgilerimin teklif hazırlanması amacıyla seçtiğim tedarikçilerle paylaşılmasını Kişisel Verilerin Korunması Kanunu kapsamında onaylıyorum.
          </span>
        </label>
        {errors.consent && <p className="pl-7 text-xs text-destructive">{errors.consent}</p>}
      </div>
      <Button type="submit" size="lg" disabled={disabled || pending} className="h-11 w-full bg-energy text-energy-foreground hover:bg-energy/90 sm:w-fit sm:px-6">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {submitLabel}
      </Button>
    </form>
  )
}
