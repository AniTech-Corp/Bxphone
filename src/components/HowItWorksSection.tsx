'use client'

import React from 'react'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

const SELL_WORKFLOW_STEPS = [
  {
    step: '01',
    kicker: 'Estimasi 5 Menit',
    title: 'Pilih perangkat dan dapatkan estimasi harga',
    desc: 'Cari merek serta tipe perangkatmu, isi kondisi fisik dan kelengkapan singkat, lalu terima kisaran penawaran secara transparan.',
    image: '/images/articles/guide-qc.jpg',
    imageAlt: 'Pemeriksaan spesifikasi dan estimasi harga gadget',
  },
  {
    step: '02',
    kicker: 'Trade-In atau COD',
    title: 'Pilih metode penjualan atau lokasi transaksi',
    desc: 'Tentukan Trade-In ke unit baru atau jual tunai Cash Out, lalu pilih datang ke basecamp Bekasi atau jadwalkan COD ke lokasimu.',
    image: '/images/articles/guide-tradein.jpg',
    imageAlt: 'Serah terima dan pertemuan COD tukar tambah gadget',
  },
  {
    step: '03',
    kicker: 'Langsung Cair',
    title: 'Selesaikan pemeriksaan perangkat dan terima pembayaran',
    desc: 'Perangkat dicek singkat bersama di depan mata, data pribadi dibantu reset tuntas, dan dana langsung ditransfer atau dibayar tunai.',
    image: '/images/why-us-editorial.jpg',
    imageAlt: 'Pemeriksaan bersama dan penyelesaian transaksi BexPhone',
  },
]

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="cara-kerja"
      aria-labelledby="cara-kerja-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FAF7F2] py-14 md:py-20"
    >
      <div className="mj-container">
        <RevealBlock className="mb-10 flex flex-col gap-3 md:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
              Cara Kerja Penjualan
            </p>
            <h2
              id="cara-kerja-heading"
              className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
            >
              Tiga Langkah Praktis Menjual Gadget
            </h2>
          </div>
          <p className="max-w-md text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base">
            Alur ringkas yang dirancang agar kamu tahu kisaran nilai sejak awal sampai pembayaran
            diterima.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {SELL_WORKFLOW_STEPS.map((item, idx) => (
            <RevealBlock key={item.step} delay={idx * 0.08}>
              <SpotlightSurface
                variant="light"
                className="group flex h-full flex-col rounded-3xl border border-[#DFD3C3] bg-[#FFFDF9] shadow-[0_10px_28px_-18px_rgba(44,34,27,0.16)] transition-colors hover:border-[#8E6E46]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F4ECE1]">
                  <img
                    src={item.image}
                    alt={item.imageAlt}
                    width={420}
                    height={262}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2C221B]/45 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-3 left-4 rounded-lg bg-[#FFFDF9]/95 px-2.5 py-1 font-mono text-[11px] font-medium text-[#2C221B] shadow-xs">
                    {item.kicker}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <span className="font-editorial text-4xl font-semibold leading-none text-[#8E6E46]/70">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold leading-snug text-[#2C221B]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm font-light leading-relaxed text-[#5A4C41]">
                    {item.desc}
                  </p>
                </div>
              </SpotlightSurface>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  )
}
