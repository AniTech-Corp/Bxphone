'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { PHONE_PRODUCTS, type PhoneProduct } from '@/data/products'
import { STORE_NAME } from '@/config/store'
import { UnitCard } from './UnitCard'
import { UnitDetailModal } from './CatalogSection'
import { useShop } from './ShopContext'
import { CodLocationsCarousel } from './CodLocationsCarousel'
import { FaqAndSeoLinksSection } from './FaqAndSeoLinksSection'

const ACCEPTED_BRANDS = [
  { name: 'Apple', logo: '/images/brands/apple.svg' },
  { name: 'Samsung', logo: '/images/brands/samsung.svg' },
  { name: 'Xiaomi', logo: '/images/brands/xiaomi.svg' },
  { name: 'OPPO', logo: '/images/brands/oppo.svg' },
  { name: 'vivo', logo: '/images/brands/vivo.svg' },
  { name: 'realme', logo: '/images/brands/realme.svg' },
  { name: 'POCO', logo: '/images/brands/poco.svg' },
  { name: 'ASUS', logo: '/images/brands/asus.svg' },
  { name: 'Lenovo', logo: '/images/brands/lenovo.svg' },
  { name: 'HP', logo: '/images/brands/hp.svg' },
  { name: 'Acer', logo: '/images/brands/acer.svg' },
  { name: 'DELL', logo: '/images/brands/dell.svg' },
]

const PROCESS_ROWS = [
  {
    num: '01',
    title: 'Cek estimasi dari rumah',
    desc: 'Sebutkan merek, tipe, penyimpanan, dan kondisi fisik melalui form singkat. Penawaran awal dikirim dalam beberapa menit.',
  },
  {
    num: '02',
    title: 'Tentukan lokasi COD atau basecamp',
    desc: 'Tim kami siap datang ke rumah atau kantor di area Jabodetabek, atau langsung bertemu di basecamp Bekasi.',
  },
  {
    num: '03',
    title: 'Cek terbuka, reset data, langsung cair',
    desc: 'Fungsi perangkat diperiksa bersama, akun iCloud atau Google direset di tempat, lalu dana langsung ditransfer saat deal.',
  },
]

const COMMITMENTS = [
  {
    title: 'Harga mengikuti kondisi asli',
    desc: 'Taksiran dihitung dari region, baterai, fisik, dan kelengkapan tanpa potongan yang tidak dijelaskan di awal.',
  },
  {
    title: 'Data pribadi dibersihkan bersama',
    desc: 'Keluar akun dan factory reset dilakukan di depan pemilik sebelum perangkat berpindah tangan.',
  },
  {
    title: 'Nota resmi & garansi tertulis',
    desc: 'Setiap unit yang dijual dan setiap servis disertai bukti tertulis lengkap dengan IMEI atau nomor seri.',
  },
  {
    title: 'Teknisi keliling siap dipanggil',
    desc: 'Ganti baterai, LCD, kaca belakang, dan port charging dikerjakan langsung di tempat dalam 15 sampai 30 menit.',
  },
]

export const MaujualHome: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart } = useShop()
  const [inspectUnit, setInspectUnit] = useState<PhoneProduct | null>(null)

  const readyUnits = useMemo(
    () => PHONE_PRODUCTS.filter((p) => p.stockStatus === 'Ready').slice(0, 4),
    [],
  )

  return (
    <>
      {/* 1. Minimalist Editorial Hero */}
      <section className="bg-[#FAF7F2] pb-16 pt-12 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
        <div className="mj-container">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="min-w-0 lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#725534]">
                Bekasi &amp; Jabodetabek
              </p>
              <h1 className="font-editorial mt-4 text-[clamp(2.25rem,4.6vw,3.55rem)] font-semibold leading-[1.08] tracking-[-0.03em] text-[#2C221B]">
                Jual gadget lama,{' '}
                <span className="text-[#725534]">langsung cair</span> atau tukar tambah.
              </h1>
              <p className="mt-5 max-w-md text-[15px] font-normal leading-[1.65] text-[#5A4C41] sm:text-base">
                Taksiran jujur dalam hitungan menit, transaksi tenang di basecamp Bekasi atau COD
                di tempat kamu.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
                <Link
                  href="/jual-hp"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#2C221B] px-8 text-sm font-medium tracking-wide text-[#FAF7F2] transition-colors hover:bg-[#3A2E26]"
                >
                  Cek Harga Jual
                </Link>
                <Link
                  href="/jual-hp?mode=trade-in"
                  className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#2C221B] underline decoration-[#B9A489] underline-offset-[6px] transition-colors hover:text-[#725534] hover:decoration-[#725534]"
                >
                  Tukar Tambah
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl bg-[#2C221B]">
                <img
                  src="/images/mid-banner-devices.jpg"
                  alt="Koleksi smartphone dan MacBook di BexPhone"
                  width={960}
                  height={640}
                  fetchPriority="high"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Clean Container-Aligned Dual Methods: Cash Out vs Trade-In */}
      <section aria-labelledby="methods-heading" className="border-t border-[#E6DDD0] bg-[#FFFDF9]">
        <h2 id="methods-heading" className="sr-only">
          Pilihan metode penjualan Cash Out dan Trade-In
        </h2>
        <div className="mj-container">
          <div className="grid grid-cols-1 divide-y divide-[#E6DDD0] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="flex flex-col justify-between py-12 lg:py-16 lg:pr-14">
              <div className="max-w-md">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#725534]">
                  Cash Out
                </p>
                <h3 className="font-editorial mt-3 text-[clamp(1.65rem,2.6vw,2.15rem)] font-semibold leading-[1.14] text-[#2C221B]">
                  Jual langsung, dana langsung masuk.
                </h3>
                <p className="mt-3.5 text-sm font-light leading-[1.7] text-[#5A4C41]">
                  Tidak perlu membeli unit baru. Kirim detail perangkat, cek terbuka bersama, dan
                  terima transfer begitu harga disepakati.
                </p>
              </div>
              <div className="mt-7">
                <Link
                  href="/jual-hp"
                  className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#2C221B] underline decoration-[#8E6E46] underline-offset-[6px] transition-colors hover:text-[#725534]"
                >
                  Jual perangkat sekarang
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between py-12 lg:py-16 lg:pl-14">
              <div className="max-w-md">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#725534]">
                  Trade-In
                </p>
                <h3 className="font-editorial mt-3 text-[clamp(1.65rem,2.6vw,2.15rem)] font-semibold leading-[1.14] text-[#2C221B]">
                  Tukar tambah ke unit pilihan kamu.
                </h3>
                <p className="mt-3.5 text-sm font-light leading-[1.7] text-[#5A4C41]">
                  Jadikan harga gadget lama sebagai potongan langsung untuk unit ready di{' '}
                  {STORE_NAME}. Migrasi data dibantu di tempat.
                </p>
              </div>
              <div className="mt-7">
                <Link
                  href="/jual-hp?mode=trade-in"
                  className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#2C221B] underline decoration-[#8E6E46] underline-offset-[6px] transition-colors hover:text-[#725534]"
                >
                  Mulai tukar tambah
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Refined Hairline Process */}
      <section
        id="cara-kerja"
        aria-labelledby="how-heading"
        className="scroll-mt-24 bg-[#FAF7F2] py-20 sm:py-24 lg:py-28"
      >
        <div className="mj-container grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#725534]">
              Alur Transaksi
            </p>
            <h2
              id="how-heading"
              className="font-editorial mt-3 text-[clamp(1.75rem,2.8vw,2.35rem)] font-semibold leading-[1.14] text-[#2C221B]"
            >
              Tiga langkah sederhana dari rumah.
            </h2>
            <p className="mt-4 max-w-xs text-sm font-light leading-[1.7] text-[#5A4C41]">
              Tanpa antre dan tanpa tebak harga. Setiap tahap dilakukan terbuka bersama tim kami.
            </p>
          </div>

          <ol className="divide-y divide-[#E2D8CA] border-y border-[#E2D8CA] lg:col-span-8">
            {PROCESS_ROWS.map((row) => (
              <li
                key={row.num}
                className="grid grid-cols-1 gap-2 py-8 sm:grid-cols-[64px_1fr] sm:items-baseline sm:gap-8 sm:py-9"
              >
                <span className="font-mono text-xs tracking-widest text-[#725534] tabular-nums">
                  {row.num}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-[#2C221B] sm:text-[18px]">
                    {row.title}
                  </h3>
                  <p className="mt-2 max-w-lg text-sm font-light leading-[1.7] text-[#5A4C41]">
                    {row.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Quiet Borderless Brand Wall */}
      <section aria-labelledby="brands-heading" className="border-t border-[#E6DDD0] bg-[#FFFDF9] py-16 sm:py-20">
        <div className="mj-container">
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
            <p
              id="brands-heading"
              className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#625448]"
            >
              Merek yang diterima &amp; dijual
            </p>
            <Link
              href="/jual-hp"
              className="text-xs font-medium text-[#725534] underline decoration-[#C9B49A] underline-offset-[5px] hover:text-[#2C221B]"
            >
              Merek lainnya
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-x-8 gap-y-9 sm:grid-cols-4 lg:grid-cols-6">
            {ACCEPTED_BRANDS.map((brand) => (
              <Link
                key={brand.name}
                href={`/jual-hp?brand=${encodeURIComponent(brand.name)}`}
                className="flex min-h-[40px] items-center justify-center opacity-55 transition-opacity hover:opacity-100"
              >
                <img
                  src={brand.logo}
                  alt={`Cek harga ${brand.name}`}
                  width={88}
                  height={28}
                  loading="lazy"
                  className="h-5 w-auto max-w-[88px] object-contain sm:h-6"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Minimal Gallery Unit Showcase */}
      <section aria-labelledby="store-heading" className="border-t border-[#E6DDD0] bg-[#FAF7F2] py-20 sm:py-24">
        <div className="mj-container">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#725534]">
                BexPhone Store
              </p>
              <h2
                id="store-heading"
                className="font-editorial mt-2 text-[clamp(1.75rem,2.8vw,2.35rem)] font-semibold leading-[1.14] text-[#2C221B]"
              >
                Unit ready pilihan
              </h2>
            </div>
            <Link
              href="/katalog"
              className="text-sm font-medium text-[#2C221B] underline decoration-[#B9A489] underline-offset-[6px] transition-colors hover:text-[#725534]"
            >
              Lihat semua katalog
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-5 gap-y-8 min-[480px]:grid-cols-2 lg:grid-cols-4">
            {readyUnits.map((product) => (
              <UnitCard
                key={product.id}
                product={product}
                onInspect={setInspectUnit}
                onAddToCart={addToCart}
                saved={wishlist.includes(product.id)}
                onToggleSave={toggleWishlist}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Quiet Dark Espresso Editorial Split */}
      <section aria-labelledby="why-heading" className="bg-[#211914] py-20 text-[#FAF7F2] sm:py-24 lg:py-28">
        <div className="mj-container grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="overflow-hidden rounded-2xl bg-[#2C221B] lg:col-span-5">
            <img
              src="/images/why-us-editorial.jpg"
              alt="Pemeriksaan unit secara transparan di BexPhone"
              width={640}
              height={760}
              loading="lazy"
              className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]"
            />
          </div>

          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#E6C99E]">
              Standar Layanan
            </p>
            <h2
              id="why-heading"
              className="font-editorial mt-3 text-[clamp(1.8rem,3.1vw,2.55rem)] font-semibold leading-[1.12] text-[#FAF7F2]"
            >
              Dirancang agar jual, tukar, dan servis terasa tenang.
            </h2>

            <dl className="mt-10 divide-y divide-white/12 border-y border-white/12">
              {COMMITMENTS.map((item) => (
                <div
                  key={item.title}
                  className="grid grid-cols-1 gap-1.5 py-6 sm:grid-cols-12 sm:gap-6"
                >
                  <dt className="text-sm font-medium text-[#FAF7F2] sm:col-span-5 sm:text-[15px]">
                    {item.title}
                  </dt>
                  <dd className="text-sm font-light leading-[1.7] text-[#DFD2C2] sm:col-span-7">
                    {item.desc}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* 7. Real Locations & Centered FAQ */}
      <CodLocationsCarousel />
      <FaqAndSeoLinksSection />

      <UnitDetailModal
        unit={inspectUnit}
        onClose={() => setInspectUnit(null)}
        onAddToCart={addToCart}
      />
    </>
  )
}
