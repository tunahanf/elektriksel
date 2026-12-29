import type { SubscriberType } from '@/config/tariff'
import type { UsageRow, UsageStatus } from '@/lib/usage'

export const MONTH_LABELS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'] as const

/** Aylık tüketim dağılımları (Ocak → Aralık). Mutlak değil, oransal. */
const PROFILES = {
  /** Kışın ısıtma, yazın klima: iki tepeli. */
  home: [1.25, 1.13, 0.87, 0.67, 0.63, 0.94, 1.35, 1.42, 0.99, 0.7, 0.82, 1.16],
  /** Yazın klima yükü öne çıkar, kış daha düz. */
  shop: [0.95, 0.9, 0.9, 0.9, 0.95, 1.1, 1.25, 1.25, 1.05, 0.9, 0.9, 0.95],
  /** Vardiyalı üretim: düz, Ağustos'ta toplu izin düşüşü. */
  factory: [1.02, 1.0, 1.04, 0.98, 1.0, 1.03, 1.05, 0.85, 1.02, 1.03, 1.0, 0.98],
} as const

/** Yıllık toplamı verilen dağılıma göre 12 aya böler; yuvarlama farkı son aya eklenir, toplam tam tutar. */
function spread(annualKwh: number, profile: readonly number[]): UsageRow[] {
  const sum = profile.reduce((a, b) => a + b, 0)
  const months = profile.map((weight) => Math.round((annualKwh * weight) / sum))
  const drift = annualKwh - months.reduce((a, b) => a + b, 0)
  return months.map((kwh, i) => ({ label: MONTH_LABELS[i], kwh: i === months.length - 1 ? kwh + drift : kwh }))
}

export interface Scenario {
  id: string
  label: string
  subscriberType: SubscriberType
  /** Senaryonun göstermek istediği sonuç; testler bunu doğrular. */
  expectedStatus: UsageStatus
  rows: readonly UsageRow[]
}

const scenario = (
  id: string,
  label: string,
  subscriberType: SubscriberType,
  expectedStatus: UsageStatus,
  annualKwh: number,
  profile: readonly number[],
): Scenario => ({ id, label, subscriberType, expectedStatus, rows: spread(annualKwh, profile) })

/** "Örnek veriyle dene" senaryoları: her abone tipi için limit altı, limite yakın ve limit aşan birer örnek. */
export const SCENARIOS: readonly Scenario[] = [
  scenario('home-small', 'Tek Kişilik Daire', 'mesken', 'safe', 1_800, PROFILES.home),
  scenario('home-family', 'Klimalı Aile Evi', 'mesken', 'warning', 2_700, PROFILES.home),
  scenario('home-large', 'Kalabalık Müstakil Ev', 'mesken', 'over', 5_500, PROFILES.home),
  scenario('shop-small', 'Mahalle Bakkalı', 'ticarethane', 'safe', 9_000, PROFILES.shop),
  scenario('shop-cafe', 'Küçük Kafe', 'ticarethane', 'warning', 13_500, PROFILES.shop),
  scenario('shop-market', 'Süpermarket', 'ticarethane', 'over', 90_000, PROFILES.shop),
  scenario('factory-workshop', 'Küçük Atölye', 'sanayi', 'safe', 8_000, PROFILES.factory),
  scenario('factory-carpentry', 'Marangozhane', 'sanayi', 'warning', 13_800, PROFILES.factory),
  scenario('factory-mid', 'Orta Ölçekli Fabrika', 'sanayi', 'over', 240_000, PROFILES.factory),
]
