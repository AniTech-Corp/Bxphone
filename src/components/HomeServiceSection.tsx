'use client'

import React, { useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Building2, ChevronRight, Home } from 'lucide-react'
import { SERVICE_PRICING, SERVICE_TYPES } from '@/data/services'
import { formatRupiah } from '@/config/store'

const SHORT_SERVICE_LABELS: Record<string, { title: string; sub: string }> = {
  battery: { title: 'Ganti Baterai', sub: '15-25 menit · Garansi 6 bulan' },
  lcd: { title: 'Ganti LCD / Layar', sub: '20-35 menit · Garansi 3 bulan' },
  backdoor: { title: 'Ganti Backdoor', sub: '30-45 menit · Garansi 30 hari' },
  charging_port: { title: 'Ganti Charging Port', sub: '25-40 menit · Garansi 3 bulan' },
  motherboard_check: { title: 'Cek Mesin / IC', sub: '30 menit diagnosa · Basecamp' },
}

export const HomeServiceSection: React.FC = () => {
  const serviceRows = useMemo(() => {
    return SERVICE_TYPES.map((svc) => {
      const minPrice = Math.min(...SERVICE_PRICING.map((item) => item.prices[svc.id].min))
      const compact = SHORT_SERVICE_LABELS[svc.id]
      return {
        ...svc,
        displayTitle: compact?.title ?? svc.label,
        displaySub: compact?.sub ?? `${svc.durationLabel} · ${svc.warrantyLabel}`,
        minPrice,
      }
    })
  }, [])

  return (
    <section
      id="bagian-servis"
      aria-labelledby="bagian-servis-heading"
      className="scroll-mt-20 border-y border-[#EAE0D5] bg-[#F4ECE1] py-12 md:py-16"
    >
      <div className="mj-container">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Left 6 Columns: Dedicated Service Explanation + Basecamp vs Home Service + Single CTA */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#725534] uppercase">
                03 · Servis &amp; Home Service
              </p>
              <h2
                id="bagian-servis-heading"
                className="mt-2 text-2xl font-semibold leading-tight text-[#2C221B] sm:text-3xl lg:text-[40px] lg:leading-[1.1]"
              >
                Servis di Basecamp atau Teknisi ke Lokasi
              </h2>
              <p className="mt-3 text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base">
                Ganti baterai, LCD, kaca belakang, port cas, hingga diagnosa mesin dikerjakan
                transparan di depan mata dengan garansi sparepart hingga 6 bulan.
              </p>

              {/* Two Service Modes Comparison Card */}
              <div className="mt-6 divide-y divide-[#EAE0D5] overflow-hidden rounded-2xl border border-[#DFD3C3] bg-[#FFFDF9]">
                <div className="flex items-start gap-3.5 p-4 sm:p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4ECE1] text-[#8E6E46]">
                    <Home className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#2C221B] sm:text-base">
                      Home Service Panggilan (15-35 Menit)
                    </h3>
                    <p className="mt-0.5 text-xs font-light leading-relaxed text-[#5A4C41] sm:text-sm">
                      Teknisi datang ke rumah atau kantor area Bekasi &amp; Jabodetabek. Rekam
                      video kondisi awal, tes fungsi bersama, bayar setelah selesai.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-4 sm:p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4ECE1] text-[#8E6E46]">
                    <Building2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#2C221B] sm:text-base">
                      Datang ke Basecamp Bekasi Selatan
                    </h3>
                    <p className="mt-0.5 text-xs font-light leading-relaxed text-[#5A4C41] sm:text-sm">
                      Cocok untuk penggantian cepat, cek arus mesin / IC, perbaikan kena air, atau
                      konsultasi langsung dengan teknisi.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Single Clear CTA for the Entire Service Section */}
            <div className="mt-7">
              <Link
                href="/servis"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#3A2E26] px-7 text-base font-semibold text-[#FAF7F2] transition-colors hover:bg-[#2C221B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
              >
                <span>Hitung Biaya &amp; Booking Servis</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Right 6 Columns: Live Service Tariff Ledger from src/data/services.ts */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-[#DFD3C3] bg-[#FFFDF9] lg:col-span-6">
            <div className="border-b border-[#EAE0D5] px-5 py-4 sm:px-6">
              <h3 className="text-base font-semibold text-[#2C221B] sm:text-lg">
                Estimasi Layanan Servis
              </h3>
              <p className="mt-0.5 text-xs text-[#5E5044]">
                Klik layanan untuk langsung hitung biaya sesuai tipe HP
              </p>
            </div>

            <div className="flex flex-1 flex-col divide-y divide-[#EFE6DA]">
              {serviceRows.map((svc) => (
                <Link
                  key={svc.id}
                  href={`/servis?type=${svc.id}`}
                  className="group flex min-h-[72px] flex-1 items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAF7F2] active:bg-[#F4ECE1] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#725534] sm:px-6"
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-[#2C221B] transition-colors group-hover:text-[#725534]">
                      {svc.displayTitle}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#5E5044]">
                      {svc.displaySub}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 text-right">
                    <span className="text-xs font-semibold text-[#725534] tabular-nums sm:text-sm">
                      Mulai {formatRupiah(svc.minPrice)}
                    </span>
                    <ChevronRight
                      className="h-4 w-4 text-[#8E6E46] transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
