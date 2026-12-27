import type { Decision } from '@/lib/decision'
import { formatKwh, formatUnitPrice } from '@/lib/format'

export interface DecisionCopy {
  title: string
  reason: string
}

/** `estimatedFromMonths`: tüketim eksik aylardan yıllığa tamamlandıysa girilen ay sayısı. */
export function decisionCopy(d: Decision, thresholdTlPerKwh: number, estimatedFromMonths?: number): DecisionCopy {
  const copy = baseCopy(d, thresholdTlPerKwh)
  if (!estimatedFromMonths) return copy
  return { ...copy, reason: `Bu cevap, ${estimatedFromMonths} aylık verinizden yıllığa tamamlanan bir tahmine dayanıyor. ${copy.reason}` }
}

function baseCopy(d: Decision, thresholdTlPerKwh: number): DecisionCopy {
  const threshold = `yaklaşık ${formatUnitPrice(thresholdTlPerKwh, false)} TL`
  switch (d.kind) {
    case 'stay':
      return {
        title: 'Hayır, Yerinizde Kalın',
        reason: 'Yıllık limitin altındasınız ve devlet destekli tarifeden yararlanıyorsunuz. Tedarikçi değiştirirseniz bu desteği kaybedersiniz.',
      }
    case 'protect':
      return {
        title: 'Önce Tüketiminizi Koruyun',
        reason: `Devlet destekli tarifedesiniz, ama yıllık limite yalnızca ${formatKwh(d.remainingKwh)} kaldı. Limitin altında kalmak sizin için en iyi seçenek.`,
      }
    case 'reduce':
      return {
        title: 'Tüketiminizi Azaltın, Bu Arada Teklif Toplayın',
        reason: `${d.excessKwh > 0 ? `Limiti ${formatKwh(d.excessKwh)} aşıyorsunuz.` : 'Yıllık limite ulaştınız.'} Bir takvim yılı boyunca ayda ${formatKwh(d.monthlyReductionKwh)} daha az tüketirseniz sonraki yıl destekli tarifeye dönebilirsiniz, ancak gelecek yılın limiti değişebilir. O zamana kadar kilovatsaat başına enerji bedeli ${threshold}'nin altında olan bir teklif size kazandırır.`,
      }
    case 'collect':
      return {
        title: 'Evet, Teklif Toplayın',
        reason: `Limiti ${formatKwh(d.excessKwh)} aşıyorsunuz. Yine de her teklif kazandırmaz: yalnızca kilovatsaat başına enerji bedeli ${threshold}'nin altındaysa geçin.`,
      }
  }
}
