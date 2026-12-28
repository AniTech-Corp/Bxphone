'use client'

import React from 'react'
import { BadgeCheck, Clock, Recycle, ShieldCheck } from 'lucide-react'
import { STORE_NAME } from '@/config/store'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

const CORE_ADVANTAGES = [
  {
    icon: Clock,
    title: 'Proses penjualan cepat dan praktis',
    desc: 'Cukup isi detail singkat untuk estimasi awal 5 menit, lalu selesaikan transaksi lewat basecamp atau COD di lokasimu.',
  },
  {
    icon: BadgeCheck,
    title: 'Harga penawaran transparan',
    desc: 'Nilai taksiran dihitung terbuka mengikuti kondisi fisik, kelengkapan, dan harga pasar tanpa potongan tersembunyi.',
  },
  {
    icon: ShieldCheck,
    title: 'Transaksi aman dan terpercaya',
    desc: 'Pemeriksaan dilakukan bersama di depan mata, data pribadi dibantu reset tuntas, dan pembayaran cair sebelum unit diserahkan.',
  },
  {
    icon: Recycle,
    title: 'Mendukung penggunaan kembali elektronik',
    desc: 'Setiap perangkat yang kamu jual kembali dikurasi dan dimanfaatkan ulang untuk mengurangi limbah elektronik secara bertanggung jawab.',
  },
]

export const WhyUsAndAboutSection: React.FC = () => {
  return (
    <section
      id="keunggulan"
      aria-labelledby="keunggulan-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FAF7F2] py-14 md:py-20"
    >
      <div className="mj-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <RevealBlock className="flex justify-center lg:col-span-5">
            <div className="relative w-full max-w-[440px]">
              <div
                aria-hidden="true"
                className="absolute -bottom-3 -left-3 h-full w-full rounded-3xl border border-[#DFD3C3] bg-[#F4ECE1]"
              />
              <img
                src="/images/why-us-editorial.jpg"
                alt={`Tim ${STORE_NAME} membantu pelanggan mengecek kondisi smartphone bersama`}
                width={440}
                height={340}
                loading="lazy"
                className="relative z-10 h-auto w-full rounded-3xl border border-[#DFD3C3] bg-white object-cover shadow-[0_18px_40px_-24px_rgba(44,34,27,0.28)]"
              />
            </div>
          </RevealBlock>

          <RevealBlock delay={0.08} className="lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
              Keunggulan Layanan
            </p>
            <h2
              id="keunggulan-heading"
              className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
            >
              Kenapa Menjual Gadget di {STORE_NAME}?
            </h2>
            <p className="mt-2.5 text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base">
              Dirancang agar setiap transaksi jual maupun tukar tambah terasa tenang, cepat, dan
              jelas dari awal sampai akhir.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {CORE_ADVANTAGES.map((item) => {
                const Icon = item.icon
                return (
                  <SpotlightSurface
                    key={item.title}
                    variant="light"
                    className="rounded-2xl border border-[#E5D9CA] bg-[#FFFDF9] p-5 transition-colors hover:border-[#C9B49A]"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E6DACB] bg-[#F4ECE1] text-[#725534]">
                      <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold leading-snug text-[#2C221B] sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs font-light leading-relaxed text-[#5A4C41] sm:text-sm">
                      {item.desc}
                    </p>
                  </SpotlightSurface>
                )
              })}
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  )
}
