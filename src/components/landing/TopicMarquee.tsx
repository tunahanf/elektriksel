import { Marquee } from '@/components/ui/marquee'

const TOPICS = ['Yıllık Limit', 'Geçiş Eşiği', 'Devlet Destekli Tarife', 'Teklif Karşılaştırma', 'Tüketim Analizi', 'Bölgenizdeki Tedarikçiler', 'Hazır Teklif E-postası', 'Gerçek Borsa Verisi'] as const

export function TopicMarquee() {
  return (
    <Marquee pauseOnHover className="mx-auto max-w-6xl py-10 mask-x-from-80% [--duration:45s] [--gap:0.75rem]">
      {TOPICS.map((topic) => (
        <span key={topic} className="rounded-full border bg-card px-4 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground">{topic}</span>
      ))}
    </Marquee>
  )
}
