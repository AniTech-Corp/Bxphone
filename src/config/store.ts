/**
 * Konfigurasi terpusat toko BexPhone.
 * Ganti WHATSAPP_NUMBER di satu tempat ini agar seluruh tombol order,
 * booking home service, dan jual / tukar tambah otomatis mengarah ke nomor kamu.
 */
export const STORE_NAME = 'BexPhone'
export const STORE_TAGLINE = 'Jual Beli HP Bekas Terkurasi & Servis Panggilan Jabodetabek'
export const WHATSAPP_NUMBER =
  (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '6285888293372').replace(/[^0-9]/g, '') ||
  '6285888293372'

export const STORE_CONTACT = {
  whatsappDisplay: '+62 858-8829-3372',
  areaLayanan: 'Bekasi, Jakarta, Depok, Tangerang & Bogor (Jabodetabek)',
  basecampAddress: 'Jl. Ahmad Yani No. 18, Bekasi Selatan, Kota Bekasi',
  hours: 'Senin – Minggu · 09.00 – 21.00 WIB',
  googleMapsUrl: 'https://maps.google.com/?q=Bekasi+Selatan+Kota+Bekasi',
  instagramUrl: 'https://instagram.com/bexphone.id',
  tiktokUrl: 'https://tiktok.com/@bexphone.id',
  instagramHandle: '@bexphone.id',
  tiktokHandle: '@bexphone.id',
} as const

export function buildWhatsAppUrl(message: string): string {
  const cleanNumber = WHATSAPP_NUMBER.replace(/[^0-9]/g, '')
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount)
}
