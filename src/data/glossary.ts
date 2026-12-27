/** Kullanıcıya "i" butonuyla açıklanan terimler. Sade Türkçe, kısaltmasız. */
export const GLOSSARY = {
  ptf: {
    title: 'Piyasa Takas Fiyatı',
    body: 'Elektriğin toptan satış fiyatı. Elektrik borsasında her saat için ayrı belirlenir. Tedarikçiler elektriği bu fiyattan alır, size bunun üzerine kendi masraf ve kârlarını ekleyerek satar.',
  },
  support: {
    title: 'Yenilenebilir Enerji Destek Maliyeti',
    body: 'Rüzgâr ve güneş gibi kaynaklardan üretilen elektriğe verilen desteğin tüketicilere yansıyan payı. Her ay yeniden hesaplanır. Burada elektrik borsasının yayımladığı son 12 ayın ortalamasını kullanıyoruz.',
  },
  threshold: {
    title: 'Geçiş Eşiği',
    body: 'Yıllık limite ulaşanların anlaşma yapmadan ödediği yaklaşık enerji bedeli. Limit konutlarda 3.000 kWh, işyeri ve fabrikalarda 15.000 kWh. Limit üstündeyseniz yalnızca bu bedelin altındaki bir teklif size kazandırır. Dağıtım bedeli tedarikçiye göre değişmediği için hesaba katılmaz.',
  },
  assumptions: {
    title: 'Bu Rakamlar Nasıl Hesaplandı?',
    body: 'Son 12 tamamlanmış ayın ortalama toptan fiyatına aynı ayların yenilenebilir enerji destek maliyetini ekleyip resmi katsayıyla çarptık. İkisi de elektrik borsasının yayımladığı gerçek veridir, ama gelecek aylarda değişecekleri için sonuç yaklaşıktır. Vergiler ve dağıtım bedeli dahil değildir. Her teklif daha ucuz değildir, bu yüzden teklifi eşikle karşılaştırın.',
  },
} as const

export type GlossaryKey = keyof typeof GLOSSARY
