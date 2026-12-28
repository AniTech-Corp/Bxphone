export interface GuideArticle {
  id: string
  category: string
  publishedAt: string
  readTime: string
  title: string
  excerpt: string
  accentBg: string
  sections: Array<{
    heading: string
    body: string
  }>
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    id: 'cara-baca-3utools',
    category: 'Panduan Cek',
    publishedAt: '24 Des 2026',
    readTime: '3 menit baca',
    title: 'Cara Membaca Laporan 3uTools Sebelum Membeli iPhone Bekas',
    excerpt:
      'Kenali arti Verification Score 100, perbedaan baterai ori vs suntikan, dan cara mengecek apakah layar atau kamera pernah diganti.',
    accentBg: '#F5EDE2',
    sections: [
      {
        heading: '1. Cek Verification Report & Warna Hijau',
        body: 'Pastikan seluruh komponen utama (LCD, Front Camera, Rear Camera, Battery Serial, Touch ID/Face ID) berstatus "Normal" berwarna hijau. Jika ada tulisan merah bertuliskan "Changed", artinya komponen tersebut sudah pernah diganti.',
      },
      {
        heading: '2. Bandingkan Cycle Count dan Battery Health',
        body: 'Baterai original memiliki korelasi masuk akal antara jumlah cycle count dan persentase BH. Sebagai patokan, cycle count 150–300 wajar berada di kisaran 90%–96%. Jika cycle count sudah 800+ tetapi BH tertulis 100%, patut diwaspadai baterai suntikan.',
      },
      {
        heading: '3. Tes Fisik Tetap Wajib',
        body: 'Laporan 3uTools adalah pengecekan awal. Selalu uji langsung True Tone, Face ID, mikrofon rekam video, speaker atas-bawah, dan sinyal SIM card sebelum melunasi pembayaran.',
      },
    ],
  },
  {
    id: 'bedanya-ibox-inter-sein',
    category: 'Pasar Gadget',
    publishedAt: '18 Des 2026',
    readTime: '3 menit baca',
    title: 'Perbedaan iPhone Ex-iBox, Ex-Inter All Op, dan Samsung Resmi SEIN',
    excerpt:
      'Pahami perbedaan kode region PA/A, ID/A, ZP/A, keamanan IMEI jangka panjang, serta mana yang paling pas untuk budget harian kamu.',
    accentBg: '#F2EAE0',
    sections: [
      {
        heading: 'iPhone Ex-iBox (PA/A, ID/A, SA/A)',
        body: 'Unit resmi distributor Indonesia yang IMEI-nya terdaftar permanen di database Kemenperin. Keunggulannya adalah sinyal aman seumur hidup tanpa risiko pemblokiran dan harga jual kembali paling stabil.',
      },
      {
        heading: 'iPhone Ex-Inter All Operator',
        body: 'Unit dari luar negeri (Singapura ZP/A, Jepang J/A, Amerika LL/A) yang sinyalnya sudah aktif untuk semua kartu Indonesia. Harganya lebih hemat dibanding Ex-iBox, sehingga cocok untuk pemakai yang mengutamakan value dengan garansi sinyal toko tertulis.',
      },
      {
        heading: 'Samsung Resmi SEIN',
        body: 'Unit resmi Samsung Electronics Indonesia yang mendukung Dual SIM fisik/eSIM penuh serta bisa dicek langsung lewat aplikasi bawaan Samsung Members Diagnostics.',
      },
    ],
  },
  {
    id: 'kapan-ganti-baterai',
    category: 'Tips Perangkat',
    publishedAt: '12 Des 2026',
    readTime: '2 menit baca',
    title: 'Tanda Baterai HP Harus Diganti & Estimasi Waktu Home Service',
    excerpt:
      'Jangan tunggu baterai kembung sampai mengangkat layar. Kenali 4 tanda umum dan bagaimana proses ganti baterai 20 menit di depan mata.',
    accentBg: '#F6EFE6',
    sections: [
      {
        heading: 'Kapan Waktu Tepat Ganti Baterai?',
        body: 'Umumnya baterai layak diganti ketika Battery Health turun di bawah 78%, persentase baterai melompat turun drastis, HP terasa cepat panas saat pemakaian ringan, atau muncul notifikasi "Service" di menu Battery.',
      },
      {
        heading: 'Proses Pengerjaan 15–30 Menit',
        body: 'Teknisi BexPhone merekam video kondisi awal, membuka unit dengan alat standar, membersihkan sisa lem lama, memasang baterai baru + lem seal tahan cipratan ulang, lalu mengetes arus pengisian daya bersama kamu.',
      },
    ],
  },
  {
    id: 'checklist-jual-tukar-tambah',
    category: 'Tips Menjual',
    publishedAt: '05 Des 2026',
    readTime: '2 menit baca',
    title: 'Checklist Aman Sebelum Jual atau Tukar Tambah HP Lama',
    excerpt:
      'Langkah singkat agar data pribadi aman 100%, proses migrasi ke HP baru lancar, dan HP lamamu mendapat taksiran harga setinggi mungkin.',
    accentBg: '#F3EBE0',
    sections: [
      {
        heading: '1. Backup WhatsApp & Foto Lebih Dulu',
        body: 'Cadangkan chat WhatsApp ke Google Drive / iCloud dan pastikan akun email pemulihan aktif. Saat tukar tambah COD bersama BexPhone, tim kami juga membantu memindahkan seluruh data ke HP baru.',
      },
      {
        heading: '2. Matikan Find My iPhone / Akun Google',
        body: 'Sebelum reset pabrik, pastikan keluar dari iCloud (Find My OFF) atau akun Google (FRP OFF) agar proses pengecekan unit saat COD berlangsung cepat dalam hitungan menit.',
      },
    ],
  },
]
