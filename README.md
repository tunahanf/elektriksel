# Elektriksel

Kullanıcının elektrik tüketimini analiz edip yıllık Son Kaynak Tedarik Tarifesi (SKTT) limitine göre durumunu gösteren ve bölgesindeki tedarikçilerden ikili anlaşma teklifi istemesini sağlayan web arayüzü.

## Çalıştırma

```bash
npm install
npm run dev     # http://localhost:5173 (tanıtım), /hesapla (hesaplama)
npm test        # analiz mantığı testleri (vitest)
npm run build
```

## Yapı

| Yol | İçerik |
|-----|--------|
| `src/config/tariff.ts` | 2027 limitleri, limit yılı ve katsayılar (kaynaklar dosyada) — **her yıl güncellenmeli** |
| `src/data/regions.ts` | 7 coğrafi bölge ve 81 il |
| `src/data/suppliers.ts` | Bölgesel tedarikçi listesi — **taslak, `verified: false`** |
| `src/lib/usage.ts` | CSV okuma + yıllık analiz (testli) |
| `src/lib/decision.ts` | "Değiştirmeli Miyim?" karar kuralları (testli) |
| `src/lib/offers.ts` | Tekliflerin okunması ve mevcut tarifeyle sıralanması (testli) |
| `src/lib/limitTracker.ts` | Takvim yılı içinde limite ulaşma tahmini (testli) |
| `src/lib/usageSource.ts` | Aylık döküm ya da yıllık toplam girişi (testli) |
| `src/lib/quote.ts` | Form doğrulama (zod) ve talep kaydı |
| `src/lib/route.ts` | Adrese göre sayfa seçimi, tanıtımdan hesaplamaya değer taşıma (testli) |
| `src/components/landing/*` | Tanıtım sayfası (`/`) |
| `src/components/app/*` | Hesaplama sayfası bileşenleri (`/hesapla`) |
| `src/components/ui/*` | shadcn/ui ve Magic UI (`marquee`, `border-beam`, `animated-list`, `text-reveal`, `blur-fade`, `number-ticker`, `bento-grid`, `interactive-hover-button`, `line-shadow-text`, `animated-beam`, `typing-animation`, `scroll-progress`, `dot-pattern`) |
| `src/components/{CountUp,BlurText,BorderGlow,CardSwap}.tsx` | React Bits |
| `src/components/ui/faq.tsx` | [Rare UI](https://rareui.com) (lisans: `licenses/rare-ui.txt`) |

## Yayınlama

Tek sayfalık uygulamadır: sunucu, `/hesapla` adresinde de `index.html` döndürmelidir. Vercel için bu ayar `vercel.json` dosyasındadır.

## Bilinen eksikler

- Teklif talepleri şimdilik tarayıcıda (localStorage) saklanıyor; `submitQuoteRequest` bir backend API'siyle değiştirilmeli.
- Tedarikçi listesinin il dağılımı doğrulanmalı.
- Piyasa fiyatı ve destek maliyeti `npm run data` ile EPİAŞ'tan elle yenilenir (`.env` hesabı gerekir).
- Normal tarife fiyatları doğrulanamadığı için yıllık maliyet gösterilmiyor.
- GDZ'nin dışa aktarım biçimi bilinmediği için genel CSV okuyucu kullanılıyor (satır başına dönem + kWh). Gerçek bir GDZ dökümüyle test edilmeli.
