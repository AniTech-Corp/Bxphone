PANDUAN UPLOAD FOTO ASLI UNIT HP BEXPHONE
=========================================

1. Simpan foto asli setiap unit di folder ini (public/images/units/) dengan ukuran rekomendasi:
   - Rasio: 4:3 (mis. 800x600 px atau 1200x900 px)
   - Format: .jpg atau .webp (usahakan < 150 KB per file agar loading cepat di HP)

2. Saran penamaan file sesuai kode unit di src/data/products.ts:
   - ip-001.jpg  -> iPhone 15 Pro 256 GB Natural Titanium
   - ip-002.jpg  -> iPhone 14 Pro 128 GB Space Black
   - ip-003.jpg  -> iPhone 13 128 GB Midnight
   - ip-004.jpg  -> iPhone 11 128 GB White
   - ip-005.jpg  -> iPhone 15 128 GB Blue
   - ip-006.jpg  -> iPhone 12 Pro 256 GB Pacific Blue
   - ss-001.jpg  -> Samsung Galaxy S23 Ultra 256 GB Phantom Black
   - ss-002.jpg  -> Samsung Galaxy A55 5G 256 GB Awesome Iceblue
   - ss-003.jpg  -> Samsung Galaxy S24 256 GB Cobalt Violet
   - ss-004.jpg  -> Samsung Galaxy Z Flip5 256 GB Mint

3. Cara mengaktifkan foto di website:
   Buka src/data/products.ts lalu isi field:
     imageUrl: '/images/units/ip-001.jpg',
   Dan opsional untuk galeri multi-foto di modal detail:
     galleryImages: [
       '/images/units/ip-001-depan.jpg',
       '/images/units/ip-001-belakang.jpg',
       '/images/units/ip-001-3utools.jpg',
       '/images/units/ip-001-box.jpg',
     ],
