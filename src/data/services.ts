export type ServiceBrand = 'iPhone' | 'Samsung' | 'Xiaomi / POCO' | 'OPPO / vivo / Lainnya'

export type ServiceTypeId =
  | 'battery'
  | 'lcd'
  | 'backdoor'
  | 'charging_port'
  | 'motherboard_check'

export interface ServiceTypeMeta {
  id: ServiceTypeId
  label: string
  shortDesc: string
  durationLabel: string
  warrantyLabel: string
  homeServiceReady: boolean
}

export interface ServiceModelPrice {
  model: string
  brand: ServiceBrand
  prices: Record<ServiceTypeId, { min: number; max: number; note?: string }>
}

export const SERVICE_TYPES: ServiceTypeMeta[] = [
  {
    id: 'battery',
    label: 'Ganti Baterai',
    shortDesc: 'Baterai drop, kembung, atau BH di bawah 75%.',
    durationLabel: '15 – 25 Menit',
    warrantyLabel: 'Garansi 6 Bulan',
    homeServiceReady: true,
  },
  {
    id: 'lcd',
    label: 'Ganti LCD / Layar',
    shortDesc: 'Layar retak, bergaris, blank, atau touch error.',
    durationLabel: '20 – 35 Menit',
    warrantyLabel: 'Garansi 3 Bulan',
    homeServiceReady: true,
  },
  {
    id: 'backdoor',
    label: 'Ganti Backdoor / Kaca Belakang',
    shortDesc: 'Kaca belakang pecah atau retak parah.',
    durationLabel: '30 – 45 Menit',
    warrantyLabel: 'Garansi Lem & Presisi 30 Hari',
    homeServiceReady: true,
  },
  {
    id: 'charging_port',
    label: 'Ganti Charging Port / Konektor',
    shortDesc: 'Cas longgar, putus-nyambung, atau tidak mengisi.',
    durationLabel: '25 – 40 Menit',
    warrantyLabel: 'Garansi 3 Bulan',
    homeServiceReady: true,
  },
  {
    id: 'motherboard_check',
    label: 'Cek Mesin / Mati Total / IC',
    shortDesc: 'Diagnosa arus, IC power/charging, atau kena air.',
    durationLabel: '30 Menit (Diagnosa)',
    warrantyLabel: 'Garansi Servis 30 – 90 Hari',
    homeServiceReady: false,
  },
]

export const SERVICE_PRICING: ServiceModelPrice[] = [
  {
    model: 'iPhone X / XR / XS',
    brand: 'iPhone',
    prices: {
      battery: { min: 275000, max: 350000, note: 'Cell High Capacity + Waterproof Seal' },
      lcd: { min: 550000, max: 950000, note: 'Opsi Incell / OLED Original + True Tone Copy' },
      backdoor: { min: 250000, max: 350000 },
      charging_port: { min: 275000, max: 375000 },
      motherboard_check: { min: 50000, max: 150000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'iPhone 11 / 11 Pro / 11 Pro Max',
    brand: 'iPhone',
    prices: {
      battery: { min: 325000, max: 450000, note: 'Bisa pindah BMS agar BH terbaca 100%' },
      lcd: { min: 650000, max: 1350000, note: 'True Tone dipindah dari layar lama' },
      backdoor: { min: 300000, max: 425000 },
      charging_port: { min: 325000, max: 425000 },
      motherboard_check: { min: 50000, max: 150000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'iPhone 12 / 12 Pro / 12 Pro Max',
    brand: 'iPhone',
    prices: {
      battery: { min: 390000, max: 525000, note: 'Tersedia opsi pindah chip BMS' },
      lcd: { min: 950000, max: 1950000, note: 'OLED GX / Ori Cabutan + True Tone' },
      backdoor: { min: 375000, max: 500000 },
      charging_port: { min: 375000, max: 490000 },
      motherboard_check: { min: 75000, max: 150000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'iPhone 13 / 13 Pro / 13 Pro Max',
    brand: 'iPhone',
    prices: {
      battery: { min: 450000, max: 620000, note: 'Sudah termasuk gasket tahan percikan' },
      lcd: { min: 1350000, max: 2950000, note: 'Tersedia solusi Jumper Green Screen Pro/PM' },
      backdoor: { min: 450000, max: 600000 },
      charging_port: { min: 425000, max: 550000 },
      motherboard_check: { min: 75000, max: 175000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'iPhone 14 / 14 Pro / 15 Series',
    brand: 'iPhone',
    prices: {
      battery: { min: 550000, max: 790000, note: 'Original Grade + Seal Baru' },
      lcd: { min: 1850000, max: 3900000, note: 'OLED Original Service Pack / Cabutan' },
      backdoor: { min: 550000, max: 850000 },
      charging_port: { min: 490000, max: 690000 },
      motherboard_check: { min: 100000, max: 200000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'Samsung Galaxy A Series (A34 / A54 / A55)',
    brand: 'Samsung',
    prices: {
      battery: { min: 275000, max: 375000, note: 'Original SEIN Sparepart' },
      lcd: { min: 850000, max: 1450000, note: 'Super AMOLED Original + Frame' },
      backdoor: { min: 225000, max: 325000 },
      charging_port: { min: 250000, max: 350000 },
      motherboard_check: { min: 50000, max: 125000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'Samsung Galaxy S Series (S21 / S22 / S23 / S24)',
    brand: 'Samsung',
    prices: {
      battery: { min: 350000, max: 490000, note: 'Original Service Pack' },
      lcd: { min: 1950000, max: 3650000, note: 'Dynamic AMOLED 2X Original + Frame' },
      backdoor: { min: 325000, max: 475000 },
      charging_port: { min: 350000, max: 475000 },
      motherboard_check: { min: 75000, max: 175000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'Xiaomi / Redmi Note / POCO F & X Series',
    brand: 'Xiaomi / POCO',
    prices: {
      battery: { min: 225000, max: 375000, note: 'Original High Capacity + Seal Rapi' },
      lcd: { min: 550000, max: 1450000, note: 'IPS / AMOLED Original sesuai tipe' },
      backdoor: { min: 175000, max: 325000 },
      charging_port: { min: 195000, max: 325000 },
      motherboard_check: { min: 50000, max: 150000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
  {
    model: 'OPPO Reno / Find · vivo V / X · realme & Lainnya',
    brand: 'OPPO / vivo / Lainnya',
    prices: {
      battery: { min: 225000, max: 390000, note: 'Original Grade Fast Charging Ready' },
      lcd: { min: 575000, max: 1650000, note: 'AMOLED / Curved AMOLED Original' },
      backdoor: { min: 185000, max: 350000 },
      charging_port: { min: 195000, max: 325000 },
      motherboard_check: { min: 50000, max: 150000, note: 'Gratis biaya cek jika lanjut servis' },
    },
  },
]

export const JABODETABEK_AREAS = [
  'Bekasi Selatan / Barat / Timur / Utara',
  'Jakarta Timur / Selatan',
  'Jakarta Pusat / Barat / Utara',
  'Depok & Cibubur',
  'Tangerang & Tangsel (BSD/Bintaro)',
  'Bogor Kota & Cibinong',
] as const

export const FAQ_ITEMS = [
  {
    q: 'Bagaimana ketentuan garansi HP bekas dan garansi servis di BexPhone?',
    a: 'Setiap HP bekas mendapatkan garansi fungsi toko 14–30 hari (tidak berlaku bila segel rusak, jatuh, atau kena air). Untuk servis ganti baterai garansi 6 bulan dan ganti LCD garansi 3 bulan selama tidak pecah fisik atau terkena cairan.',
  },
  {
    q: 'Apakah ada biaya transport untuk Home Service panggilan?',
    a: 'Gratis transport untuk radius 5 km dari basecamp Bekasi Selatan. Untuk area Jabodetabek lainnya, biaya transport transparan Rp 25.000 – Rp 60.000 (diinformasikan di awal lewat WhatsApp sebelum teknisi berangkat).',
  },
  {
    q: 'Apakah HP Ex-Inter aman dipakai dengan kartu SIM Indonesia?',
    a: 'Semua unit Ex-Inter All Operator yang kami jual sudah lolos uji sinyal langsung dengan kartu lokal (Telkomsel, XL, Indosat) dan dilengkapi garansi sinyal tertulis. Untuk keamanan permanen jangka panjang, kami selalu menyarankan unit Ex-iBox / Resmi SEIN.',
  },
  {
    q: 'Berapa lama pengerjaan Home Service di lokasi?',
    a: 'Untuk ganti baterai, ganti LCD, dan ganti charging port rata-rata selesai dalam 15–35 menit dan dikerjakan langsung di depan mata Anda tanpa perlu meninggalkan HP.',
  },
] as const
