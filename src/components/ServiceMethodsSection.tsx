'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

const TRADE_IN_POINTS = [
  'Nilai perangkat lama langsung memotong harga unit pilihanmu',
  'Tersedia unit baru segel (BNIB) maupun bekas lolos QC 3uTools',
  'Gratis bantu pindah data WhatsApp, foto & akun saat COD',
]

const CASH_OUT_POINTS = [
  'Jual langsung tanpa wajib membeli perangkat pengganti',
  'Cek fisik transparan di basecamp Bekasi atau di lokasi kamu',
  'Pembayaran instan lewat transfer bank atau uang tunai di tempat',
]

export const ServiceMethodsSection: React.FC = () => {
  return (
    <section
      id="metode-penjualan"
      aria-labelledby="metode-penjualan-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FAF7F2] py-14 md:py-20"
    >
      <div className="mj-container">
        <RevealBlock className="mb-10 text-center md:mb-12">
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
            Pilihan Metode Penjualan
          </p>
          <h2
            id="metode-penjualan-heading"
            className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
          >
            Tukar Tambah atau Jual Tunai Sesuai Kebutuhanmu
          </h2>
          <p className="mj-subtitle mx-auto mt-2.5 max-w-2xl text-sm sm:text-base">
            Dua jalur transaksi yang sama cepat dan terbukanya, tinggal sesuaikan dengan rencanamu.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: Trade-In — Sculptural Champagne Sand Surface */}
          <RevealBlock>
            <SpotlightSurface
              variant="sand"
              className="flex h-full flex-col justify-between rounded-3xl border border-[#DFD3C3] bg-[#F4ECE1] p-7 shadow-[0_14px_34px_-22px_rgba(44,34,27,0.18)] sm:p-9"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-lg bg-[#FFFDF9] px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-[#725534] uppercase ring-1 ring-[#DFD3C3]">
                      Upgrade Perangkat
                    </span>
                    <h3 className="font-editorial mt-4 text-3xl font-semibold text-[#2C221B] sm:text-4xl">
                      Trade-In
                    </h3>
                  </div>

                  <div className="hidden h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#DFD3C3] bg-[#FFFDF9] p-1.5 sm:flex sm:items-center sm:justify-center">
                    <img
                      src="/images/units/iphone-15-pro.jpg"
                      alt="Trade-In perangkat lama ke unit baru"
                      width={76}
                      height={76}
                      loading="lazy"
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                </div>

                <p className="mt-3 text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base">
                  Tukar perangkat lamamu langsung dengan seri lebih baru di katalog kami. Cukup
                  bayar selisihnya setelah pemeriksaan fisik selesai.
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-[#DFD3C3] pt-5 text-sm text-[#2C221B]">
                  {TRADE_IN_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6E46]"
                        strokeWidth={2.4}
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/jual-hp"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2C221B] px-6 text-sm font-semibold text-[#FAF7F2] transition-all hover:-translate-y-0.5 hover:bg-[#3A2E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
                >
                  <span>Ajukan Trade-In</span>
                  <ArrowRight className="h-4 w-4 text-[#E6C99E]" aria-hidden="true" />
                </Link>
                <Link
                  href="/katalog"
                  className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#725534] underline-offset-4 hover:text-[#2C221B] hover:underline"
                >
                  Lihat Katalog Unit
                </Link>
              </div>
            </SpotlightSurface>
          </RevealBlock>

          {/* Card 2: Cash Out — Contrasting Deep Espresso Surface */}
          <RevealBlock delay={0.08}>
            <SpotlightSurface
              variant="dark"
              className="flex h-full flex-col justify-between rounded-3xl border border-[#4A3B31] bg-[#2C221B] p-7 text-[#FAF7F2] shadow-[0_24px_50px_-24px_rgba(44,34,27,0.5)] sm:p-9"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block rounded-lg border border-[#E6C99E]/30 bg-white/[0.06] px-3 py-1 font-mono text-[11px] font-medium tracking-wider text-[#E6C99E] uppercase">
                      Cair Tunai / Transfer
                    </span>
                    <h3 className="font-editorial mt-4 text-3xl font-semibold text-[#FAF7F2] sm:text-4xl">
                      Cash Out
                    </h3>
                  </div>

                  <div className="hidden h-20 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#FAF7F2] p-1.5 sm:flex sm:items-center sm:justify-center">
                    <img
                      src="/images/units/macbook-air-m2.jpg"
                      alt="Jual tunai laptop dan smartphone bekas"
                      width={80}
                      height={64}
                      loading="lazy"
                      className="h-full w-full object-contain mix-blend-multiply"
                    />
                  </div>
                </div>

                <p className="mt-3 text-sm font-light leading-relaxed text-[#DFD2C2] sm:text-base">
                  Ubah gadget bekas yang jarang terpakai menjadi uang tunai dalam satu kali temu.
                  Tanpa proses lelang panjang atau potongan tersembunyi.
                </p>

                <ul className="mt-6 space-y-2.5 border-t border-white/12 pt-5 text-sm text-[#FAF7F2]">
                  {CASH_OUT_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C99E]"
                        strokeWidth={2.4}
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-2">
                <Link
                  href="/jual-hp"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FAF7F2] px-6 text-sm font-semibold text-[#2C221B] transition-all hover:-translate-y-0.5 hover:bg-[#EFE5D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C99E]"
                >
                  <span>Jual Tunai Sekarang</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </SpotlightSurface>
          </RevealBlock>
        </div>
      </div>
    </section>
  )
}
