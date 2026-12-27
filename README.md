# Elektriksel

Kullanıcının elektrik tüketimini analiz edip yıllık Son Kaynak Tedarik Tarifesi (SKTT) limitine göre durumunu gösteren ve bölgesindeki tedarikçilerden ikili anlaşma teklifi istemesini sağlayan web arayüzü.

## Çalıştırma

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # analiz mantığı testleri (vitest)
npm run build
```

## Yapı

| Yol | İçerik |
|-----|--------|
| `src/config/tariff.ts` | 2027 limitleri ve katsayılar (kaynaklar dosyada) — **her yıl güncellenmeli** |
| `src/data/regions.ts` | 7 coğrafi bölge ve 81 il |
| `src/data/suppliers.ts` | Bölgesel tedarikçi listesi — **taslak, `verified: false`** |
| `src/lib/usage.ts` | CSV okuma + yıllık analiz (testli) |
| `src/lib/decision.ts` | "Değiştirmeli Miyim?" karar kuralları (testli) |
| `src/lib/usageSource.ts` | Aylık döküm ya da yıllık toplam girişi (testli) |
| `src/lib/quote.ts` | Form doğrulama (zod) ve talep kaydı |
| `src/components/app/*` | Sayfa bileşenleri |
| `src/components/ui/*` | shadcn/ui |
| `src/components/{CountUp,SpotlightCard,ShinyText}.tsx` | React Bits |

## Bilinen eksikler

- Teklif talepleri şimdilik tarayıcıda (localStorage) saklanıyor; `submitQuoteRequest` bir backend API'siyle değiştirilmeli.
- Tedarikçi listesinin il dağılımı doğrulanmalı.
- Piyasa fiyatı ve destek maliyeti `npm run data` ile EPİAŞ'tan elle yenilenir (`.env` hesabı gerekir).
- Normal tarife fiyatları doğrulanamadığı için yıllık maliyet gösterilmiyor.
- GDZ'nin dışa aktarım biçimi bilinmediği için genel CSV okuyucu kullanılıyor (satır başına dönem + kWh). Gerçek bir GDZ dökümüyle test edilmeli.
