/**
 * Tarife parametreleri. Son kontrol: 26.12.2026.
 *
 * Limitler: https://www.epdk.gov.tr/Detay/Icerik/16-38/son-kaynak-tedarik-tarifesi-sktt-sikca-sorulan-
 * Katsayılar: https://www.enerjisa.com.tr/musteri-bilgilendirme/son-kaynak-tedarik-tarifesi-limit-degisikligi-hakkinda-bilgilendirme
 *             https://www.enerjigunlugu.net/son-kaynak-tedarik-tarifesi-limitleri-2026-icin-belirlendi-65469h.htm
 *
 * 2027 kararı: 30.10.2026 tarihli ve 15005 sayılı Kurul Kararı (Resmî Gazete 31.10.2026, 33416). Katsayılar değişmedi:
 *             https://hukukcularevi.com/elektrikte-son-kaynak-tedarik-tarifesi-sktt/
 *
 * EPDK bu değerleri her yıl yeniden belirler.
 */
export type SubscriberType = 'mesken' | 'ticarethane' | 'sanayi'

export const SUBSCRIBER_LABELS: Record<SubscriberType, string> = {
  mesken: 'Mesken (Konut)',
  ticarethane: 'Ticarethane (İşyeri)',
  sanayi: 'Sanayi (Fabrika)',
}

/**
 * Son Kaynak Tedarik Tarifesi (SKTT) yıllık limiti, kWh. 2027 limitleridir.
 * 2027'deki tarifeyi 2026 tüketimi de belirlediği için şimdiden bunlar kullanılır.
 * Limite eşit tüketim limit üstü sayılır.
 */
export const SKTT_LIMIT_KWH: Record<SubscriberType, number> = {
  mesken: 3_000,
  ticarethane: 15_000,
  sanayi: 15_000,
}

/** Limit üstü enerji bedeli = (PTF + YEKDEM) × katsayı. 2027 kararındaki değerler. */
export const SKTT_FACTOR: Record<SubscriberType, number> = {
  mesken: 1.05,
  ticarethane: 1.0938,
  sanayi: 1.0938,
}

/**
 * Serbest tüketici limiti, yıllık kWh. Tedarikçi seçebilmek için aşılması gereken tüketim; SKTT limitinden ayrıdır.
 * 24.12.2026 tarihli ve 15162 sayılı Kurul Kararı (Resmî Gazete 27.12.2026, 33473). 1 Ocak 2027'de yürürlüğe girer; 2026'da 500'dü.
 */
export const FREE_CONSUMER_LIMIT_KWH = 300

/** Limitin bu oranına yaklaşan kullanıcıyı uyar. */
export const WARNING_RATIO = 0.85
