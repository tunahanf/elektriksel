export type RegionId =
  | 'marmara'
  | 'ege'
  | 'akdeniz'
  | 'ic-anadolu'
  | 'karadeniz'
  | 'dogu-anadolu'
  | 'guneydogu-anadolu'

export interface Region {
  id: RegionId
  name: string
  provinces: readonly string[]
}

export const REGIONS: readonly Region[] = [
  {
    id: 'marmara',
    name: 'Marmara',
    provinces: ['Balıkesir', 'Bilecik', 'Bursa', 'Çanakkale', 'Edirne', 'İstanbul', 'Kırklareli', 'Kocaeli', 'Sakarya', 'Tekirdağ', 'Yalova'],
  },
  {
    id: 'ege',
    name: 'Ege',
    provinces: ['Afyonkarahisar', 'Aydın', 'Denizli', 'İzmir', 'Kütahya', 'Manisa', 'Muğla', 'Uşak'],
  },
  {
    id: 'akdeniz',
    name: 'Akdeniz',
    provinces: ['Adana', 'Antalya', 'Burdur', 'Hatay', 'Isparta', 'Kahramanmaraş', 'Mersin', 'Osmaniye'],
  },
  {
    id: 'ic-anadolu',
    name: 'İç Anadolu',
    provinces: ['Aksaray', 'Ankara', 'Çankırı', 'Eskişehir', 'Karaman', 'Kayseri', 'Kırıkkale', 'Kırşehir', 'Konya', 'Nevşehir', 'Niğde', 'Sivas', 'Yozgat'],
  },
  {
    id: 'karadeniz',
    name: 'Karadeniz',
    provinces: ['Amasya', 'Artvin', 'Bartın', 'Bayburt', 'Bolu', 'Çorum', 'Düzce', 'Giresun', 'Gümüşhane', 'Karabük', 'Kastamonu', 'Ordu', 'Rize', 'Samsun', 'Sinop', 'Tokat', 'Trabzon', 'Zonguldak'],
  },
  {
    id: 'dogu-anadolu',
    name: 'Doğu Anadolu',
    provinces: ['Ağrı', 'Ardahan', 'Bingöl', 'Bitlis', 'Elazığ', 'Erzincan', 'Erzurum', 'Hakkari', 'Iğdır', 'Kars', 'Malatya', 'Muş', 'Tunceli', 'Van'],
  },
  {
    id: 'guneydogu-anadolu',
    name: 'Güneydoğu Anadolu',
    provinces: ['Adıyaman', 'Batman', 'Diyarbakır', 'Gaziantep', 'Kilis', 'Mardin', 'Siirt', 'Şanlıurfa', 'Şırnak'],
  },
]

export const ALL_PROVINCES: readonly string[] = REGIONS.flatMap((r) => r.provinces).toSorted((a, b) =>
  a.localeCompare(b, 'tr'),
)

export function findRegionByProvince(province: string): Region | undefined {
  return REGIONS.find((r) => r.provinces.includes(province))
}
