import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { FREE_CONSUMER_LIMIT_KWH, SKTT_FACTOR, type SubscriberType } from '@/config/tariff'
import { formatKwh, formatUnitPrice } from '@/lib/format'
import { MARKET } from '@/lib/pricing'

const LIMIT_SOURCE_URL = 'https://www.epdk.gov.tr/Detay/Icerik/16-38/son-kaynak-tedarik-tarifesi-sktt-sikca-sorulan-'
const dateFormat = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

export function DecisionExplanation({ subscriberType }: { subscriberType: SubscriberType }) {
  return (
    <Accordion className="rounded-xl border bg-card px-4">
      <AccordionItem value="explanation">
        <AccordionTrigger className="min-h-11 items-center">Bu Karar Nasıl Verildi?</AccordionTrigger>
        <AccordionContent className="leading-relaxed text-muted-foreground">
        <p>
          Önce yıllık tüketiminizi resmi limitle karşılaştırdık. Limitler 1 Ocak 2027'den itibaren geçerli. 2026 tüketiminiz de 2027 tarifenizi belirlediği için şimdiden bu limitleri kullanıyoruz.
        </p>
        <p>
          Tedarikçi seçme hakkına ayrıca baktık. Enerji Piyasası Düzenleme Kurulu bu hakkın yıllık tüketim sınırını 1 Ocak 2027'den itibaren 500 kWh'ten {formatKwh(FREE_CONSUMER_LIMIT_KWH)} düzeyine indirdi. Karar 27 Aralık 2026 tarihli Resmî Gazete'de yayımlandı. Bu sınır yalnızca seçme hakkını belirler, destekli tarife limitini değiştirmez.
        </p>
        <p>
          Geçiş eşiği için son 12 tamamlanmış ayın ortalama toptan fiyatına ({formatUnitPrice(MARKET.ptfAnnualAvgTlMwh / 1000)}) aynı ayların ortalama yenilenebilir enerji destek maliyetini ({formatUnitPrice(MARKET.supportAnnualAvgTlMwh / 1000)}) ekleyip {SKTT_FACTOR[subscriberType].toLocaleString('tr-TR', { maximumFractionDigits: 4 })} katsayısıyla çarptık. Katsayı 2027 için de geçerli. Piyasa fiyatları değiştikçe eşik de değişir, bu yüzden yaklaşık bir değerdir.
        </p>
        <p>
          Limit, ocaktan aralığa bir takvim yılının tüketimine göre uygulanır. Girdiğiniz son 12 ayın toplamı bundan farklı olabilir. Kesin durumunuzu dağıtım şirketinizden öğrenebilirsiniz.
        </p>
        <p>
          Piyasa verisi {dateFormat.format(new Date(MARKET.fetchedAt))} tarihli.{' '}
          <a href={LIMIT_SOURCE_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline underline-offset-4">
            Enerji Piyasası Düzenleme Kurumu Açıklaması<span className="sr-only"> (yeni sekmede açılır)</span>
          </a>
        </p>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
