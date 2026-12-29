import { FREE_CONSUMER_LIMIT_KWH } from '@/config/tariff'

/** Tedarikçi seçme hakkı yıllık tüketim sınırı aşılınca doğar; sınıra eşit tüketim yetmez. */
export function canChooseSupplier(annualKwh: number): boolean {
  return annualKwh > FREE_CONSUMER_LIMIT_KWH
}
