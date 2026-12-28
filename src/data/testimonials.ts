export interface CustomerTestimonial {
  id: string
  name: string
  city: string
  transactionType: 'Cash Out' | 'Trade-In' | 'Beli Unit' | 'Home Service'
  device: string
  rating: number
  dateLabel: string
  quote: string
  isPreviewSample: boolean
  avatarUrl?: string
}

export interface VideoReviewStory {
  id: string
  title: string
  creatorLabel: string
  duration: string
  device: string
  thumbnailUrl: string
  summary: string
  highlights: string[]
  isPreviewSample: boolean
}

/**
 * Data tampilan contoh sementara sesuai permintaan user untuk preview Section J.
 * Ganti isi array ini dengan ulasan dan video pelanggan asli saat siap tayang penuh.
 */
export const CUSTOMER_TESTIMONIALS: CustomerTestimonial[] = [
  {
    id: 'rev-1',
    name: 'Raka Pratama',
    city: 'Bekasi Selatan',
    transactionType: 'Cash Out',
    device: 'iPhone 14 Pro 256 GB',
    rating: 5,
    dateLabel: '18 Des 2026',
    quote:
      'Estimasi awal di WhatsApp sama persis dengan harga deal pas dicek di basecamp. Proses cek cuma sekitar 15 menit dan langsung ditransfer sebelum HP diserahkan.',
    isPreviewSample: true,
  },
  {
    id: 'rev-2',
    name: 'Nadia Kusuma',
    city: 'Jakarta Selatan',
    transactionType: 'Trade-In',
    device: 'MacBook Air M1 ke M2',
    rating: 5,
    dateLabel: '14 Des 2026',
    quote:
      'Tukar tambah MacBook di rumah area Tebet. Timnya sabar bantu migrasi data kerjaan sampai selesai dan harga taksirannya masuk akal tanpa potongan aneh.',
    isPreviewSample: true,
  },
  {
    id: 'rev-3',
    name: 'Dimas Saputra',
    city: 'Depok',
    transactionType: 'Cash Out',
    device: 'Samsung Galaxy S23 Ultra',
    rating: 5,
    dateLabel: '09 Des 2026',
    quote:
      'Awalnya ragu jual HP minus baret tipis di bezel, ternyata tetap dihargai jujur sesuai kondisi. Data juga dibantu reset tuntas bareng di tempat.',
    isPreviewSample: true,
  },
  {
    id: 'rev-4',
    name: 'Sinta Maharani',
    city: 'Tangerang Selatan',
    transactionType: 'Trade-In',
    device: 'iPhone 12 ke iPhone 15',
    rating: 5,
    dateLabel: '04 Des 2026',
    quote:
      'Enak banget tidak perlu repot posting jual sendiri. Cukup kirim foto dan BH lewat form, sorenya teknisi datang COD di kantor sambil bawa unit baru yang saya pilih.',
    isPreviewSample: true,
  },
  {
    id: 'rev-5',
    name: 'Bima Wijaya',
    city: 'Jakarta Timur',
    transactionType: 'Cash Out',
    device: 'iPad Pro 11" M2',
    rating: 5,
    dateLabel: '29 Nov 2026',
    quote:
      'Pelayanan ramah dan penjelasannya transparan. Setiap komponen dicek bareng jadi sama-sama tenang dan langsung cair begitu deal.',
    isPreviewSample: true,
  },
]

export const VIDEO_REVIEW_STORIES: VideoReviewStory[] = [
  {
    id: 'vid-1',
    title: 'Pengalaman Trade-In iPhone Lama ke Seri Baru via COD',
    creatorLabel: 'Cerita Pelanggan · Bekasi',
    duration: '01:42',
    device: 'iPhone 13 -> iPhone 15 Pro',
    thumbnailUrl: '/images/articles/guide-tradein.jpg',
    summary:
      'Simulasi alur lengkap mulai dari pengisian estimasi online, pemeriksaan fisik dan 3uTools bersama saat COD, hingga bantu pindah data selesai.',
    highlights: [
      'Taksiran awal keluar dalam 5 menit lewat form online.',
      'Pengecekan layar, kamera, dan baterai dilakukan terbuka bersama.',
      'Transfer data WhatsApp dan galeri dibantu sebelum reset unit lama.',
    ],
    isPreviewSample: true,
  },
  {
    id: 'vid-2',
    title: 'Cara Cek Kondisi & Penghapusan Data Sebelum Jual Cash Out',
    creatorLabel: 'Panduan Transparansi · Basecamp',
    duration: '02:05',
    device: 'MacBook & Smartphone',
    thumbnailUrl: '/images/articles/guide-qc.jpg',
    summary:
      'Ringkasan standar pengecekan perangkat dan prosedur penghapusan akun iCloud/Google agar privasi pengguna tetap aman sebelum pembayaran cair.',
    highlights: [
      'Verifikasi status Find My / akun Google secara langsung bersama pemilik.',
      'Pengecekan fisik tanpa bongkar segel saat taksiran jual beli.',
      'Bukti transaksi tertulis dan pembayaran instan sebelum serah terima.',
    ],
    isPreviewSample: true,
  },
]
