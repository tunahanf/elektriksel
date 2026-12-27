import { ExternalLink, Landmark } from 'lucide-react'

/** EPİAŞ'ın resmi Elektrik Tedarikçi Seçme Platformu. */
export const ETSP_URL = 'https://etsp.com.tr/'

export function OfficialPlatformNote() {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-muted/40 px-4 py-3 text-sm">
      <Landmark className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <p className="text-muted-foreground">
        Gerçek teklifleri elektrik borsasının resmi Elektrik Tedarikçi Seçme Platformu'nda e-Devlet ile giriş yaparak da karşılaştırabilir ve
        tedarikçi değiştirme başvurusu yapabilirsiniz.{' '}
        <a
          href={ETSP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4 hover:text-primary"
        >
          etsp.com.tr <ExternalLink className="size-3.5" />
          <span className="sr-only">(yeni sekmede açılır)</span>
        </a>
      </p>
    </div>
  )
}
