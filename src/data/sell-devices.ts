export type SellCategory =
  | 'Smartphone'
  | 'Tablet & iPad'
  | 'Smartwatch'
  | 'Laptop & MacBook'
  | 'Earbuds'
  | 'Game Console'

export type SellCategoryFilter = 'Semua' | 'Mati Total' | SellCategory

export interface SellBrandItem {
  name: string
  logo: string
  categories: SellCategory[]
}

export interface SellDeviceModel {
  id: string
  brand: string
  category: SellCategory
  model: string
  imageUrl?: string
  keywords?: string
}

export const SELL_CATEGORY_OPTIONS: Array<{ value: SellCategoryFilter; label: string }> = [
  { value: 'Semua', label: 'Semua Perangkat' },
  { value: 'Smartphone', label: 'Smartphone' },
  { value: 'Mati Total', label: 'Mati Total' },
  { value: 'Tablet & iPad', label: 'Tablet & iPad' },
  { value: 'Smartwatch', label: 'Smartwatch' },
  { value: 'Laptop & MacBook', label: 'Laptop & MacBook' },
  { value: 'Earbuds', label: 'Earbuds' },
  { value: 'Game Console', label: 'Game Console' },
]

export const SELL_BRANDS: SellBrandItem[] = [
  {
    name: 'Apple',
    logo: '/images/brands/apple.svg',
    categories: ['Smartphone', 'Tablet & iPad', 'Smartwatch', 'Laptop & MacBook', 'Earbuds'],
  },
  {
    name: 'Samsung',
    logo: '/images/brands/samsung.svg',
    categories: ['Smartphone', 'Tablet & iPad', 'Smartwatch', 'Earbuds'],
  },
  {
    name: 'Xiaomi',
    logo: '/images/brands/xiaomi.svg',
    categories: ['Smartphone', 'Tablet & iPad', 'Smartwatch', 'Earbuds'],
  },
  {
    name: 'OPPO',
    logo: '/images/brands/oppo.svg',
    categories: ['Smartphone', 'Tablet & iPad', 'Earbuds'],
  },
  {
    name: 'vivo',
    logo: '/images/brands/vivo.svg',
    categories: ['Smartphone'],
  },
  {
    name: 'realme',
    logo: '/images/brands/realme.svg',
    categories: ['Smartphone', 'Tablet & iPad', 'Earbuds'],
  },
  {
    name: 'POCO',
    logo: '/images/brands/poco.svg',
    categories: ['Smartphone'],
  },
  {
    name: 'Google',
    logo: '/images/brands/google.svg',
    categories: ['Smartphone', 'Smartwatch', 'Earbuds'],
  },
  {
    name: 'OnePlus',
    logo: '/images/brands/oneplus.svg',
    categories: ['Smartphone'],
  },
  {
    name: 'Huawei',
    logo: '/images/brands/huawei.svg',
    categories: ['Smartphone', 'Tablet & iPad', 'Smartwatch', 'Laptop & MacBook', 'Earbuds'],
  },
  {
    name: 'Honor',
    logo: '/images/brands/honor.svg',
    categories: ['Smartphone', 'Tablet & iPad'],
  },
  {
    name: 'Sony',
    logo: '/images/brands/sony.svg',
    categories: ['Smartphone', 'Game Console', 'Earbuds'],
  },
  {
    name: 'ASUS',
    logo: '/images/brands/asus.svg',
    categories: ['Smartphone', 'Laptop & MacBook', 'Game Console'],
  },
  {
    name: 'Lenovo',
    logo: '/images/brands/lenovo.svg',
    categories: ['Laptop & MacBook', 'Tablet & iPad'],
  },
  {
    name: 'HP',
    logo: '/images/brands/hp.svg',
    categories: ['Laptop & MacBook'],
  },
  {
    name: 'Acer',
    logo: '/images/brands/acer.svg',
    categories: ['Laptop & MacBook'],
  },
  {
    name: 'DELL',
    logo: '/images/brands/dell.svg',
    categories: ['Laptop & MacBook'],
  },
  {
    name: 'MSI',
    logo: '/images/brands/msi.svg',
    categories: ['Laptop & MacBook'],
  },
]

export const SELL_MODELS: SellDeviceModel[] = [
  // Featured Apple iPhones (ordered like Maujual popular list)
  { id: 'ap-ip15pm', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 15 Pro Max', imageUrl: '/images/units/iphone-15-pro.jpg', keywords: '15pm' },
  { id: 'ap-ip15p', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 15 Pro', imageUrl: '/images/units/iphone-15-pro.jpg', keywords: '15pro' },
  { id: 'ap-ip16pm', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 16 Pro Max', imageUrl: '/images/units/iphone-15-pro.jpg', keywords: '16pm' },
  { id: 'ap-ip15', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 15', imageUrl: '/images/units/iphone-15.jpg' },
  { id: 'ap-ip11', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 11', imageUrl: '/images/units/iphone-11.jpg' },
  { id: 'ap-ip13pm', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 13 Pro Max', imageUrl: '/images/units/iphone-13.jpg', keywords: '13pm' },
  { id: 'ap-ip12pm', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 12 Pro Max', imageUrl: '/images/units/iphone-12-pro.jpg' },
  { id: 'ap-ip16p', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 16 Pro', imageUrl: '/images/units/iphone-15-pro.jpg', keywords: '16pro' },
  { id: 'ap-ip14pm', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 14 Pro Max', imageUrl: '/images/units/iphone-14-pro.jpg', keywords: '14pm' },
  { id: 'ap-ip14p', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 14 Pro', imageUrl: '/images/units/iphone-14-pro.jpg' },
  { id: 'ap-ip15pl', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 15 Plus', imageUrl: '/images/units/iphone-15.jpg' },
  { id: 'ap-ip16', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 16', imageUrl: '/images/units/iphone-15.jpg' },
  { id: 'ap-ip14', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 14', imageUrl: '/images/units/iphone-13.jpg' },
  { id: 'ap-ip14pl', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 14 Plus', imageUrl: '/images/units/iphone-13.jpg' },
  { id: 'ap-ip13p', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 13 Pro', imageUrl: '/images/units/iphone-13.jpg' },
  { id: 'ap-ip13', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 13', imageUrl: '/images/units/iphone-13.jpg' },
  { id: 'ap-ip12p', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 12 Pro', imageUrl: '/images/units/iphone-12-pro.jpg' },
  { id: 'ap-ip12', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 12', imageUrl: '/images/units/iphone-12-pro.jpg' },
  { id: 'ap-ip11pm', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 11 Pro Max', imageUrl: '/images/units/iphone-11.jpg' },
  { id: 'ap-ip11p', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone 11 Pro', imageUrl: '/images/units/iphone-11.jpg' },
  { id: 'ap-ipxr', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone XR / XS / XS Max', imageUrl: '/images/units/iphone-11.jpg' },
  { id: 'ap-ipse3', brand: 'Apple', category: 'Smartphone', model: 'Apple iPhone SE (Gen 2 / Gen 3)', imageUrl: '/images/units/iphone-11.jpg' },

  // Samsung
  { id: 'ss-s24u', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy S24 Ultra', imageUrl: '/images/units/samsung-s24.jpg' },
  { id: 'ss-s24', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy S24 / S24+', imageUrl: '/images/units/samsung-s24.jpg' },
  { id: 'ss-s23u', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy S23 Ultra', imageUrl: '/images/units/samsung-s23-ultra.jpg' },
  { id: 'ss-s23', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy S23 / S23+ / FE', imageUrl: '/images/units/samsung-s24.jpg' },
  { id: 'ss-s22u', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy S22 Ultra', imageUrl: '/images/units/samsung-s23-ultra.jpg' },
  { id: 'ss-zf6', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy Z Fold5 / Fold6', imageUrl: '/images/units/samsung-z-flip5.jpg' },
  { id: 'ss-zfl5', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy Z Flip5 / Flip6', imageUrl: '/images/units/samsung-z-flip5.jpg' },
  { id: 'ss-a55', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy A55 / A54 5G', imageUrl: '/images/units/samsung-a55.jpg' },
  { id: 'ss-a35', brand: 'Samsung', category: 'Smartphone', model: 'Samsung Galaxy A35 / A34 5G', imageUrl: '/images/units/samsung-a55.jpg' },

  // Xiaomi, POCO, OPPO, vivo, realme
  { id: 'xm-14', brand: 'Xiaomi', category: 'Smartphone', model: 'Xiaomi 14 / 14 Ultra', imageUrl: '/images/units/xiaomi-14.jpg' },
  { id: 'xm-13t', brand: 'Xiaomi', category: 'Smartphone', model: 'Xiaomi 13T / 14T Pro', imageUrl: '/images/units/xiaomi-14.jpg' },
  { id: 'xm-rn13p', brand: 'Xiaomi', category: 'Smartphone', model: 'Redmi Note 13 / 13 Pro 5G', imageUrl: '/images/units/xiaomi-14.jpg' },
  { id: 'pc-f6p', brand: 'POCO', category: 'Smartphone', model: 'POCO F6 / F6 Pro', imageUrl: '/images/units/poco-f6.jpg' },
  { id: 'pc-f5', brand: 'POCO', category: 'Smartphone', model: 'POCO F5 / X6 Pro', imageUrl: '/images/units/poco-f6.jpg' },
  { id: 'op-reno12', brand: 'OPPO', category: 'Smartphone', model: 'OPPO Reno12 / Reno12 Pro 5G', imageUrl: '/images/units/oppo-reno11.jpg' },
  { id: 'op-reno11', brand: 'OPPO', category: 'Smartphone', model: 'OPPO Reno11 / Reno11 F 5G', imageUrl: '/images/units/oppo-reno11.jpg' },
  { id: 'op-findx7', brand: 'OPPO', category: 'Smartphone', model: 'OPPO Find X7 / Find N3 Flip', imageUrl: '/images/units/oppo-reno11.jpg' },
  { id: 'vv-x100', brand: 'vivo', category: 'Smartphone', model: 'vivo X100 / X100 Pro 5G', imageUrl: '/images/units/vivo-x100.jpg' },
  { id: 'vv-v40', brand: 'vivo', category: 'Smartphone', model: 'vivo V40 / V30 Pro 5G', imageUrl: '/images/units/vivo-x100.jpg' },
  { id: 'rm-gt6', brand: 'realme', category: 'Smartphone', model: 'realme GT 6 / 12 Pro+ 5G', imageUrl: '/images/units/poco-f6.jpg' },
  { id: 'gg-p9p', brand: 'Google', category: 'Smartphone', model: 'Google Pixel 8 / 9 Pro', imageUrl: '/images/units/samsung-s24.jpg' },
  { id: 'on-12', brand: 'OnePlus', category: 'Smartphone', model: 'OnePlus 12 / 12R', imageUrl: '/images/units/xiaomi-14.jpg' },
  { id: 'hw-p70', brand: 'Huawei', category: 'Smartphone', model: 'Huawei Pura 70 / P60 Pro', imageUrl: '/images/units/oppo-reno11.jpg' },
  { id: 'hn-200', brand: 'Honor', category: 'Smartphone', model: 'Honor Magic6 / 200 Pro', imageUrl: '/images/units/vivo-x100.jpg' },
  { id: 'as-rf8', brand: 'ASUS', category: 'Smartphone', model: 'ASUS ROG Phone 7 / 8', imageUrl: '/images/units/poco-f6.jpg' },

  // Tablet & iPad
  { id: 'ap-ipadp13', brand: 'Apple', category: 'Tablet & iPad', model: 'iPad Pro 13" M4', imageUrl: '/images/units/ipad-pro.jpg' },
  { id: 'ap-ipadp11m2', brand: 'Apple', category: 'Tablet & iPad', model: 'iPad Pro 11" M2 / M4', imageUrl: '/images/units/ipad-pro.jpg' },
  { id: 'ap-ipada', brand: 'Apple', category: 'Tablet & iPad', model: 'iPad Air M1 / M2', imageUrl: '/images/units/ipad-pro.jpg' },
  { id: 'ap-ipad10', brand: 'Apple', category: 'Tablet & iPad', model: 'iPad Gen 9 / Gen 10', imageUrl: '/images/units/ipad-pro.jpg' },
  { id: 'ss-tabs9', brand: 'Samsung', category: 'Tablet & iPad', model: 'Samsung Galaxy Tab S9 / S9 FE', imageUrl: '/images/units/galaxy-tab-s9.jpg' },
  { id: 'ss-tabs8', brand: 'Samsung', category: 'Tablet & iPad', model: 'Samsung Galaxy Tab S8 / S8+', imageUrl: '/images/units/galaxy-tab-s9.jpg' },
  { id: 'xm-pad6', brand: 'Xiaomi', category: 'Tablet & iPad', model: 'Xiaomi Pad 6 / Pad 6S Pro', imageUrl: '/images/units/tablet-generic.jpg' },
  { id: 'hw-matepad', brand: 'Huawei', category: 'Tablet & iPad', model: 'Huawei MatePad 11.5 / Air', imageUrl: '/images/units/tablet-generic.jpg' },

  // Laptop & MacBook
  { id: 'ap-mbp14m3', brand: 'Apple', category: 'Laptop & MacBook', model: 'MacBook Pro 14" M3 / M3 Pro', imageUrl: '/images/units/macbook-pro-m3.jpg' },
  { id: 'ap-mbp16', brand: 'Apple', category: 'Laptop & MacBook', model: 'MacBook Pro 16" M1 / M2 / M3', imageUrl: '/images/units/macbook-pro-m3.jpg' },
  { id: 'ap-mbam3', brand: 'Apple', category: 'Laptop & MacBook', model: 'MacBook Air 13" / 15" M3', imageUrl: '/images/units/macbook-air-m2.jpg' },
  { id: 'ap-mbam2', brand: 'Apple', category: 'Laptop & MacBook', model: 'MacBook Air 13" / 15" M2', imageUrl: '/images/units/macbook-air-m2.jpg' },
  { id: 'ap-mbam1', brand: 'Apple', category: 'Laptop & MacBook', model: 'MacBook Air 13" M1', imageUrl: '/images/units/macbook-air-m2.jpg' },
  { id: 'ln-slim5', brand: 'Lenovo', category: 'Laptop & MacBook', model: 'Lenovo IdeaPad Slim 3 / Slim 5', imageUrl: '/images/units/lenovo-ideapad.jpg' },
  { id: 'ln-think', brand: 'Lenovo', category: 'Laptop & MacBook', model: 'Lenovo ThinkPad X1 / T14', imageUrl: '/images/units/lenovo-ideapad.jpg' },
  { id: 'as-zen', brand: 'ASUS', category: 'Laptop & MacBook', model: 'ASUS Zenbook 14 OLED', imageUrl: '/images/units/lenovo-ideapad.jpg' },
  { id: 'as-rog', brand: 'ASUS', category: 'Laptop & MacBook', model: 'ASUS ROG Zephyrus / TUF Gaming', imageUrl: '/images/units/macbook-pro-m3.jpg' },
  { id: 'hp-pav', brand: 'HP', category: 'Laptop & MacBook', model: 'HP Pavilion / Envy x360', imageUrl: '/images/units/lenovo-ideapad.jpg' },
  { id: 'ac-swift', brand: 'Acer', category: 'Laptop & MacBook', model: 'Acer Swift Go / Nitro V', imageUrl: '/images/units/lenovo-ideapad.jpg' },
  { id: 'dl-xps', brand: 'DELL', category: 'Laptop & MacBook', model: 'Dell XPS 13 / 15', imageUrl: '/images/units/lenovo-ideapad.jpg' },
  { id: 'ms-kat', brand: 'MSI', category: 'Laptop & MacBook', model: 'MSI Katana / Modern', imageUrl: '/images/units/macbook-pro-m3.jpg' },

  // Smartwatch
  { id: 'ap-awu2', brand: 'Apple', category: 'Smartwatch', model: 'Apple Watch Ultra / Ultra 2', imageUrl: '/images/units/apple-watch-ultra.jpg' },
  { id: 'ap-aws9', brand: 'Apple', category: 'Smartwatch', model: 'Apple Watch Series 8 / 9 / 10', imageUrl: '/images/units/apple-watch-ultra.jpg' },
  { id: 'ss-gw6', brand: 'Samsung', category: 'Smartwatch', model: 'Galaxy Watch 6 / Watch 7 / Ultra', imageUrl: '/images/units/smartwatch-galaxy.jpg' },
  { id: 'hw-watchgt', brand: 'Huawei', category: 'Smartwatch', model: 'Huawei Watch GT 4 / GT 5', imageUrl: '/images/units/smartwatch-galaxy.jpg' },

  // Earbuds
  { id: 'ap-app2', brand: 'Apple', category: 'Earbuds', model: 'AirPods Pro Gen 2 (USB-C / Lightning)', imageUrl: '/images/units/airpods-pro.jpg' },
  { id: 'ap-ap3', brand: 'Apple', category: 'Earbuds', model: 'AirPods Gen 3 / Gen 4', imageUrl: '/images/units/airpods-pro.jpg' },
  { id: 'ss-gb2p', brand: 'Samsung', category: 'Earbuds', model: 'Galaxy Buds2 Pro / Buds3 Pro', imageUrl: '/images/units/airpods-pro.jpg' },

  // Game Console
  { id: 'sn-ps5', brand: 'Sony', category: 'Game Console', model: 'PlayStation 5 / PS5 Slim', imageUrl: '/images/units/gaming-console.jpg' },
  { id: 'as-ally', brand: 'ASUS', category: 'Game Console', model: 'ASUS ROG Ally / Ally X', imageUrl: '/images/units/gaming-console.jpg' },
]

export function findDeviceImage(brand: string, model: string, category: string): string {
  const m = model.toLowerCase()
  const exact = SELL_MODELS.find((item) => item.model.toLowerCase() === m)
  if (exact?.imageUrl) return exact.imageUrl

  const partial = SELL_MODELS.find(
    (item) =>
      m &&
      (item.model.toLowerCase().includes(m) || m.includes(item.model.toLowerCase())),
  )
  if (partial?.imageUrl) return partial.imageUrl

  if (category === 'Laptop & MacBook') {
    return brand.toLowerCase() === 'apple'
      ? '/images/units/macbook-air-m2.jpg'
      : '/images/units/lenovo-ideapad.jpg'
  }
  if (category === 'Tablet & iPad') {
    if (brand.toLowerCase() === 'apple') return '/images/units/ipad-pro.jpg'
    if (brand.toLowerCase() === 'samsung') return '/images/units/galaxy-tab-s9.jpg'
    return '/images/units/tablet-generic.jpg'
  }
  if (category === 'Smartwatch') {
    return brand.toLowerCase() === 'apple'
      ? '/images/units/apple-watch-ultra.jpg'
      : '/images/units/smartwatch-galaxy.jpg'
  }
  if (category === 'Earbuds') return '/images/units/airpods-pro.jpg'
  if (category === 'Game Console') return '/images/units/gaming-console.jpg'
  return brand.toLowerCase() === 'apple'
    ? '/images/units/iphone-15-pro.jpg'
    : '/images/units/samsung-s24.jpg'
}

export function getStorageOptions(category: string): string[] {
  if (category === 'Laptop & MacBook') {
    return [
      '8 GB / 256 GB SSD',
      '8 GB / 512 GB SSD',
      '16 GB / 256 GB SSD',
      '16 GB / 512 GB SSD',
      '16 GB / 1 TB SSD',
      '32 GB / 1 TB SSD',
      'Lainnya',
    ]
  }
  if (category === 'Smartwatch') {
    return ['40 / 41 mm GPS', '44 / 45 mm GPS', '49 mm GPS + Cellular', 'Lainnya']
  }
  if (category === 'Earbuds') {
    return ['USB-C', 'Lightning', 'Standard']
  }
  if (category === 'Game Console') {
    return ['512 GB', '825 GB', '1 TB', '2 TB', 'Lainnya']
  }
  if (category === 'Tablet & iPad') {
    return [
      '64 GB WiFi',
      '128 GB WiFi',
      '256 GB WiFi',
      '512 GB WiFi',
      '128 GB Cellular',
      '256 GB Cellular',
      '512 GB Cellular',
      'Lainnya',
    ]
  }
  return ['64 GB', '128 GB', '256 GB', '512 GB', '1 TB', 'Lainnya']
}

export function getRegionOptions(brand: string, category: string): string[] {
  if (brand.toLowerCase() === 'apple') {
    return [
      'Ex-iBox / Resmi Indonesia',
      'Ex-Inter All Operator (IMEI Aman)',
      'Ex-Inter (WiFi Only / IMEI Terblokir)',
    ]
  }
  if (brand.toLowerCase() === 'samsung') {
    return ['Resmi SEIN Indonesia', 'Ex-Inter / Global']
  }
  if (category === 'Laptop & MacBook' || category === 'Game Console') {
    return ['Garansi Resmi Indonesia', 'Ex-Inter / Global']
  }
  return ['Resmi Indonesia', 'Ex-Inter / Global']
}

export interface SurveyIssueOption {
  id: string
  title: string
  subtitle?: string
}

export function getMaujualOtherIssues(brand: string, category: string): SurveyIssueOption[] {
  const isApple = brand.toLowerCase() === 'apple'

  if (category === 'Laptop & MacBook') {
    return [
      { id: 'keyboard', title: 'Keyboard atau trackpad bermasalah' },
      { id: 'battery', title: 'Baterai drop / kembung / harus selalu dicas' },
      { id: 'screen', title: 'Layar berkedip atau engsel longgar' },
      { id: 'port', title: 'Port USB / HDMI / charging tidak berfungsi' },
      { id: 'wifi', title: 'Tidak bisa tersambung ke Wi-Fi' },
      { id: 'sound', title: 'Suara bermasalah', subtitle: '(speaker atau microphone)' },
      { id: 'webcam', title: 'Webcam tidak berfungsi' },
      { id: 'biometric', title: 'Touch ID / Fingerprint tidak berfungsi' },
    ]
  }

  const base: SurveyIssueOption[] = [
    { id: 'button', title: 'Tombol yang susah ditekan' },
    { id: 'camera', title: 'Tidak bisa mengambil foto atau terdapat bintik hitam' },
    { id: 'charge', title: 'Tidak bisa di cas atau tidak bisa nyala tanpa di cas' },
    { id: 'signal', title: 'Tidak bisa melakukan panggilan keluar' },
    { id: 'touchscreen', title: 'Layar berkedip' },
    { id: 'wifi', title: 'Tidak bisa tersambung ke Wi-Fi' },
    { id: 'sound', title: 'Suara bermasalah', subtitle: '(speaker atau microphone)' },
  ]

  if (isApple) {
    return [
      ...base,
      { id: 'faceId', title: 'Tidak bisa registrasi FaceID atau TouchID' },
      {
        id: 'partOriginality',
        title: 'Pernah melakukan pergantian spare part ke part non-original Apple',
      },
      { id: 'trueTone', title: 'Terdapat fitur True Tone tapi tidak bisa digunakan' },
    ]
  }

  return [
    ...base,
    { id: 'battery', title: 'Baterai kembung' },
    { id: 'fingerprint', title: 'Tidak bisa registrasi FingerPrint atau FaceID' },
    { id: 'stylus', title: 'Tidak terdapat Stylus Original (khusus seri S-Pen/Stylus)' },
  ]
}
