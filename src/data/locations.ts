export interface CodLocationPoint {
  id: string
  badge: 'Basecamp Utama' | 'Area COD & Home Service'
  name: string
  area: string
  etaLabel: string
  hours: string
  transportNote: string
  mapsUrl?: string
  waText: string
}

export const COD_LOCATIONS: CodLocationPoint[] = [
  {
    id: 'basecamp-bekasi',
    badge: 'Basecamp Utama',
    name: 'Basecamp BexPhone Bekasi',
    area: 'Bekasi Timur & Sekitarnya',
    etaLabel: 'Cek 3uTools langsung di meja',
    hours: 'Setiap Hari · 09.00 – 21.00 WIB',
    transportNote: 'Gratis cek unit & konsultasi langsung',
    mapsUrl: 'https://maps.google.com/?q=Bekasi',
    waText: 'Halo BexPhone, saya mau buat janji datang ke Basecamp Bekasi untuk cek unit / servis HP.',
  },
  {
    id: 'cod-bekasi-kota',
    badge: 'Area COD & Home Service',
    name: 'Bekasi Kota & Summarecon',
    area: 'Bekasi Barat, Selatan, Utara, Rawalumbu',
    etaLabel: 'Estimasi tiba 20–40 menit',
    hours: 'Slot Same-Day · 10.00 – 20.00 WIB',
    transportNote: 'Gratis ongkir radius 5 km dari basecamp',
    waText: 'Halo BexPhone, saya di area Bekasi Kota/Summarecon dan mau jadwalkan COD atau Home Service.',
  },
  {
    id: 'cod-jaktim-jaksel',
    badge: 'Area COD & Home Service',
    name: 'Jakarta Timur & Selatan',
    area: 'Cibubur, Kalimalang, Tebet, Kemang, SCBD',
    etaLabel: 'Estimasi tiba 45–60 menit',
    hours: 'Slot Same-Day · 10.00 – 20.00 WIB',
    transportNote: 'Ongkos transport dikonfirmasi sebelum berangkat',
    waText: 'Halo BexPhone, saya di area Jakarta Timur/Selatan dan mau jadwalkan COD atau Home Service.',
  },
  {
    id: 'cod-depok',
    badge: 'Area COD & Home Service',
    name: 'Depok & Margonda',
    area: 'Margonda, Cinere, Cibinong, Cimanggis',
    etaLabel: 'Estimasi tiba 45–60 menit',
    hours: 'Booking H-0 / H-1 · 10.00 – 19.30 WIB',
    transportNote: 'Bisa COD kafe, rumah, atau kantor',
    waText: 'Halo BexPhone, saya di area Depok/Margonda dan mau jadwalkan COD atau Home Service.',
  },
  {
    id: 'cod-tangerang-bsd',
    badge: 'Area COD & Home Service',
    name: 'Tangerang, Bintaro & BSD',
    area: 'Bintaro, Alam Sutera, Gading Serpong, BSD',
    etaLabel: 'Slot jadwal harian teratur',
    hours: 'Booking H-1 / Same-Day tertentu',
    transportNote: 'Cek unit & pindah data dibantu di tempat',
    waText: 'Halo BexPhone, saya di area Tangerang/BSD dan mau jadwalkan COD atau Home Service.',
  },
  {
    id: 'cod-bogor',
    badge: 'Area COD & Home Service',
    name: 'Bogor Kota & Sentul',
    area: 'Sentul City, Pajajaran, Cibinong',
    etaLabel: 'Slot jadwal H-1',
    hours: 'Booking H-1 · 10.00 – 18.00 WIB',
    transportNote: 'Konfirmasi ketersediaan unit & teknisi via WA',
    waText: 'Halo BexPhone, saya di area Bogor/Sentul dan mau jadwalkan COD atau Home Service.',
  },
]
