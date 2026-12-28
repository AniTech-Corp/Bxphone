import { type PhoneBrand, type PhoneSeriesCategory } from './products'

export interface PromoBannerSlide {
  id: string
  desktopImage: string
  mobileImage: string
  alt: string
  title: string
  href?: string
  filterAction?: {
    brand?: 'Semua' | PhoneBrand
    series?: 'Semua' | PhoneSeriesCategory
  }
}

export const HERO_PROMO_BANNERS: PromoBannerSlide[] = [
  {
    id: 'promo-iphone-ready',
    desktopImage: '/images/banners/banner-iphone-ready.jpg',
    mobileImage: '/images/banners/banner-iphone-ready-mobile.jpg',
    alt: 'Promo Stok iPhone, MacBook & Samsung Lolos Cek QC Bergaransi Toko 30 Hari',
    title: 'iPhone, MacBook & Flagship Ready',
    filterAction: { brand: 'Apple', series: 'Semua' },
  },
  {
    id: 'promo-home-service',
    desktopImage: '/images/banners/banner-home-service.jpg',
    mobileImage: '/images/banners/banner-home-service-mobile.jpg',
    alt: 'Home Service HP Panggilan 15 sampai 30 Menit di Depan Mata Area Bekasi dan Jabodetabek',
    title: 'Home Service 15–30 Menit di Lokasi',
    href: '/servis',
  },
  {
    id: 'promo-tukar-tambah',
    desktopImage: '/images/banners/banner-tukar-tambah.jpg',
    mobileImage: '/images/banners/banner-tukar-tambah-mobile.jpg',
    alt: 'Jual Cepat atau Tukar Tambah HP Lama Harga Tinggi Taksiran 5 Menit COD Langsung Cair',
    title: 'Jual / Tukar Tambah COD Cair di Tempat',
    href: '/jual-hp',
  },
  {
    id: 'promo-samsung-sein',
    desktopImage: '/images/banners/banner-samsung-sein.jpg',
    mobileImage: '/images/banners/banner-samsung-sein-mobile.jpg',
    alt: 'Samsung Flagship Resmi SEIN Galaxy S23 Ultra, S24, dan Z Flip5 Fullset Mulus',
    title: 'Samsung Flagship Resmi SEIN Ready',
    filterAction: { brand: 'Samsung', series: 'Semua' },
  },
]

export const MID_PAGE_SERVICE_BANNER = {
  desktopImage: '/images/banners/banner-mid-service.jpg',
  mobileImage: '/images/banners/banner-mid-service-mobile.jpg',
  alt: 'Teknisi BexPhone Siap Datang ke Rumah atau Kantor untuk Ganti Baterai dan LCD Bergaransi',
  href: '/servis',
}
