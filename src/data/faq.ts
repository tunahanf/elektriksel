import { SKTT_LIMIT_KWH } from '@/config/tariff'
import { formatKwh } from '@/lib/format'

export const FAQ: readonly { question: string; answer: string }[] = [
  {
    question: 'Yıllık Tüketimimi Nereden Bulurum?',
    answer: 'Her faturada o dönemin tüketimi kilovatsaat olarak yazar. Son 12 faturanızdaki tüketimi toplayın. Elinizde daha az fatura varsa hesaplama sayfasında ayları tek tek girin, eksikleri ortalamanızla tamamlayalım.',
  },
  {
    question: 'Limit Ne Kadar?',
    answer: `2027 yılı için evlerde ${formatKwh(SKTT_LIMIT_KWH.mesken)}, işyerlerinde ve fabrikalarda ${formatKwh(SKTT_LIMIT_KWH.ticarethane)}. Limiti Enerji Piyasası Düzenleme Kurumu her yıl yeniden belirler.`,
  },
  {
    question: 'Limitin Altındayken Neden Değiştirmeyeyim?',
    answer: 'Limitin altındaki aboneler devlet destekli tarifeden yararlanır. Başka bir tedarikçiyle anlaşma yaptığınızda bu desteği kaybedersiniz.',
  },
  {
    question: 'Limiti Aştım, Her Teklif Kazandırır Mı?',
    answer: 'Hayır. Yalnızca kilovatsaat başına enerji bedeli geçiş eşiğinin altında olan teklifler kazandırır, fark çok küçükse geçmeye değmeyebilir. Hesaplama sayfasında elinizdeki teklifi yazıp eşikle karşılaştırabilirsiniz.',
  },
  {
    question: 'Elektriksel Benim Adıma Tedarikçi Değiştirir Mi?',
    answer: 'Hayır. Elektriksel bir tedarikçi değildir. Durumunuzu hesaplar ve teklif e-postanızı hazırlar, e-postayı siz gönderirsiniz.',
  },
  {
    question: 'Yazdığım Bilgiler Nereye Gidiyor?',
    answer: 'Hesaplama tarayıcınızda yapılır. Tüketiminiz ve iletişim bilgileriniz bir sunucuya gönderilmez. Teklif isterken yazdığınız iletişim bilgileri ise bu tarayıcıda saklanır. Ortak bir bilgisayar kullanıyorsanız işiniz bitince tarayıcı verilerini silin.',
  },
]
