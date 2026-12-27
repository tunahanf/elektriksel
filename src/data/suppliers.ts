import { findRegionByProvince, type RegionId } from './regions'

/**
 * Elektrik görevli tedarik şirketleri (perakende satış şirketleri).
 *
 * Şirket adları: e-Devlet "Elektrik Görevli Tedarik Şirketleri" listesi (21 şirket),
 * https://www.turkiye.gov.tr/elektrik-gorevli-tedarik-sirketleri
 *
 * İl dağılımı 21 elektrik dağıtım bölgesine göredir; e-Devlet sayfası il listesini
 * göstermediği için ayrıca doğrulanmalıdır. Kayseri bölgesinin komşu illerdeki bazı
 * ilçeleri ve İstanbul'un yaka ayrımı il düzeyinde gösterilemez.
 *
 * Not: Dağıtım şirketleri (GDZ, Toroslar EDAŞ vb.) elektrik satmaz; burada yalnızca
 * satış yapan perakende şirketleri yer alır. Bu şirketler ikili anlaşmayla kendi
 * bölgeleri dışındaki tüketicilere de satış yapabilir (bkz. Yeni Asır, 09.07.2026).
 * Görevli tedarik şirketleri dışında lisanslı başka tedarikçiler de vardır; bu listede yoktur.
 */
export interface Supplier {
  id: string
  /** Arayüzde gösterilen kısa ad. */
  name: string
  /** e-Devlet listesindeki tam unvan. */
  legalName: string
  /** Görevli tedarik şirketi olduğu iller. */
  provinces: readonly string[]
  /** Arayüzde ad yanında gösterilen kısa not. */
  highlight?: string
}

export const SUPPLIERS: readonly Supplier[] = [
  { id: 'akedas', name: 'AKEDAŞ Elektrik Perakende', legalName: 'AKEDAŞ Elektrik Perakende Satış Anonim Şirketi', provinces: ['Kahramanmaraş', 'Adıyaman'] },
  { id: 'coruh', name: 'Aksa Çoruh Elektrik Perakende', legalName: 'Aksa Çoruh Elektrik Perakende Satış A.Ş.', provinces: ['Trabzon', 'Artvin', 'Giresun', 'Gümüşhane', 'Rize'] },
  { id: 'firat', name: 'Aksa Fırat Elektrik Perakende', legalName: 'Aksa Fırat Elektrik Perakende Satış A.Ş.', provinces: ['Elazığ', 'Bingöl', 'Malatya', 'Tunceli'] },
  { id: 'aras', name: 'Aras Elektrik Perakende', legalName: 'Aras Elektrik Perakende Satış A.Ş', provinces: ['Erzurum', 'Ağrı', 'Ardahan', 'Bayburt', 'Erzincan', 'Iğdır', 'Kars'] },
  {
    id: 'aydem',
    name: 'Aydem Elektrik Perakende',
    legalName: 'Aydem Elektrik Perakende Satış A.Ş',
    provinces: ['Aydın', 'Denizli', 'Muğla'],
  },
  { id: 'ck-akdeniz', name: 'CK Akdeniz Elektrik Perakende', legalName: 'CK Akdeniz Elektrik Perakende Satış A.Ş.', provinces: ['Antalya', 'Burdur', 'Isparta'] },
  { id: 'ck-bogazici', name: 'CK Boğaziçi Elektrik Perakende', legalName: 'CK Boğaziçi Elektrik Perakende Satış A.Ş.', provinces: ['İstanbul'], highlight: 'Avrupa Yakası' },
  { id: 'ck-camlibel', name: 'CK Çamlıbel Elektrik Perakende', legalName: 'CK Çamlıbel Elektrik Perakende Satış A.Ş.', provinces: ['Sivas', 'Tokat', 'Yozgat'] },
  { id: 'dicle', name: 'Dicle Elektrik Perakende', legalName: 'Dicle Elektrik Perakende Satış A.Ş', provinces: ['Diyarbakır', 'Şanlıurfa', 'Mardin', 'Batman', 'Siirt', 'Şırnak'] },
  { id: 'enerjisa-baskent', name: 'Enerjisa Başkent', legalName: 'Enerjisa Başkent Elektrik Perakende Satış A.Ş.', provinces: ['Ankara', 'Bartın', 'Çankırı', 'Karabük', 'Kastamonu', 'Kırıkkale', 'Zonguldak'] },
  { id: 'enerjisa-ayedas', name: 'Enerjisa İstanbul Anadolu Yakası', legalName: 'Enerjisa İstanbul Anadolu Yakası Elektrik Perakende Satış A.Ş.', provinces: ['İstanbul'], highlight: 'Anadolu Yakası' },
  { id: 'enerjisa-toroslar', name: 'Enerjisa Toroslar', legalName: 'Enerjisa Toroslar Elektrik Perakende Satış A.Ş.', provinces: ['Adana', 'Gaziantep', 'Hatay', 'Kilis', 'Mersin', 'Osmaniye'] },
  { id: 'gediz', name: 'Gediz Elektrik Perakende', legalName: 'Gediz Elektrik Perakende Satış A.Ş', provinces: ['İzmir', 'Manisa'] },
  { id: 'kayseri', name: 'Kayseri Elektrik Perakende', legalName: 'Kayseri Elektrik Perakende Satış Anonim Şirketi', provinces: ['Kayseri'] },
  { id: 'meram', name: 'Meram Elektrik Perakende', legalName: 'Meram Elektrik Perakende Satış Anonim Şirketi', provinces: ['Konya', 'Aksaray', 'Karaman', 'Kırşehir', 'Nevşehir', 'Niğde'] },
  { id: 'osmangazi', name: 'Osmangazi Elektrik Perakende', legalName: 'Osmangazi Elektrik Perakende Satış A.Ş', provinces: ['Eskişehir', 'Afyonkarahisar', 'Bilecik', 'Kütahya', 'Uşak'] },
  { id: 'sakarya', name: 'Sakarya Elektrik Perakende', legalName: 'Sakarya Elektrik Perakende Satış A.Ş.', provinces: ['Sakarya', 'Bolu', 'Düzce', 'Kocaeli'] },
  { id: 'trakya', name: 'Trakya Elektrik Perakende', legalName: 'Trakya Elektrik Perakende Satış A.Ş', provinces: ['Edirne', 'Kırklareli', 'Tekirdağ'] },
  { id: 'vangolu', name: 'Türkerler Vangölü Elektrik Perakende', legalName: 'Türkerler Vangölü Elektrik Perakende Satış A.Ş', provinces: ['Van', 'Bitlis', 'Hakkari', 'Muş'] },
  { id: 'uludag', name: 'Uludağ Elektrik Perakende', legalName: 'Uludağ Perakende Elektrik Satış A.Ş.', provinces: ['Bursa', 'Balıkesir', 'Çanakkale', 'Yalova'] },
  { id: 'yesilirmak', name: 'Yeşilırmak Elektrik Perakende', legalName: 'Yeşilırmak Elektrik Perakende Satış A.Ş', provinces: ['Samsun', 'Amasya', 'Çorum', 'Ordu', 'Sinop'] },
]

/** İldeki görevli tedarik şirket(ler)i. İstanbul'da iki yaka için iki şirket döner. */
export function getIncumbentSuppliers(province: string): Supplier[] {
  return SUPPLIERS.filter((s) => s.provinces.includes(province))
}

export interface AlternativeSuppliers {
  /** Kullanıcıyla aynı coğrafi bölgede görevli olan şirketler. */
  nearby: Supplier[]
  /** Diğer bölgelerdeki şirketler (ikili anlaşmayla yine teklif verebilir). */
  others: Supplier[]
}

/** İldeki görevli şirket(ler) dışındaki tüm şirketler; aynı bölgedekiler ayrı gruplanır. */
export function getAlternativeSuppliers(regionId: RegionId, province: string): AlternativeSuppliers {
  const candidates = SUPPLIERS.filter((s) => !s.provinces.includes(province))
  const isNearby = (s: Supplier) => s.provinces.some((p) => findRegionByProvince(p)?.id === regionId)
  return { nearby: candidates.filter(isNearby), others: candidates.filter((s) => !isNearby(s)) }
}

function joinTr(items: readonly string[]): string {
  return items.length <= 1 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} ve ${items.at(-1)}`
}

/** "İzmir, Manisa · Ege Bölgesi" — şirketin görevli olduğu iller ve coğrafi bölge(ler)i. */
export function supplierLocation(s: Supplier): string {
  const provinces = s.highlight && s.provinces.length === 1 ? `${s.provinces[0]} (${s.highlight})` : s.provinces.join(', ')
  const regions = [...new Set(s.provinces.map((p) => findRegionByProvince(p)?.name).filter((n): n is string => !!n))]
  return `${provinces} · ${joinTr(regions)} ${regions.length > 1 ? 'Bölgeleri' : 'Bölgesi'}`
}
