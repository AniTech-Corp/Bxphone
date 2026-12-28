'use client'

import React, { useState } from 'react'
import { ClipboardCheck, FileCheck2, Minus, Plus, ScanEye, Video } from 'lucide-react'
import { FAQ_ITEMS } from '@/data/services'
import { CodLocationsCarousel } from './CodLocationsCarousel'

const STEPS = [
  {
    num: 'STEP 1',
    icon: Video,
    title: 'Cek Unit & Video Awal',
    desc: 'Sebelum HP dibongkar atau dikirim, kami cek fungsi dasar dan rekam video kondisi fisik awal sebagai bukti transparan.',
  },
  {
    num: 'STEP 2',
    icon: ScanEye,
    title: 'Pengerjaan di Depan Mata',
    desc: 'Untuk Home Service atau datang ke basecamp, teknisi membongkar dan memasang sparepart baru langsung di hadapan kamu.',
  },
  {
    num: 'STEP 3',
    icon: ClipboardCheck,
    title: 'Tes Fungsi Bersama',
    desc: 'Selesai pasang, kita uji bareng layar, True Tone, Face ID, kamera, speaker, dan pengisian daya sampai normal.',
  },
  {
    num: 'STEP 4',
    icon: FileCheck2,
    title: 'Nota Garansi Tertulis',
    desc: 'Pembayaran dilakukan setelah unit beres, lengkap dengan nota berisi IMEI dan masa garansi resmi toko.',
  },
]

export const TransparencyFaqSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <>
      <section id="transparansi" className="mj-container py-8 sm:py-12">
        <div className="mb-9 text-center">
          <h1 className="text-2xl font-semibold leading-tight text-[#2C221B] sm:text-3xl md:text-[38px]">
            Standar Kerja Transparan &amp; Garansi
          </h1>
          <p className="mj-subtitle mt-2.5 text-sm sm:text-base">
            4 tahap pengerjaan dan pengecekan yang selalu dijalankan untuk setiap transaksi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ num, icon: Icon, title, desc }) => (
            <div
              key={num}
              className="flex flex-col overflow-hidden rounded-2xl border border-[#EAE0D5] bg-[#FFFDF9] shadow-xs"
            >
              <div className="flex h-24 items-center justify-center bg-[#F3ECE2]">
                <Icon className="h-7 w-7 text-[#8E6E46]" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="flex-1 p-5">
                <p className="text-xs font-semibold tracking-widest text-[#8B7B6D] uppercase">
                  {num}
                </p>
                <h2 className="mt-1.5 text-lg font-medium text-[#725534]">{title}</h2>
                <p className="mt-2 text-sm font-light leading-relaxed text-[#625448]">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-14">
          <div className="mb-7 text-center">
            <h2 className="text-2xl font-semibold text-[#2C221B] sm:text-3xl">
              Seputar Pertanyaan Umum (FAQ)
            </h2>
            <p className="mj-subtitle mt-2 text-sm sm:text-base">
              Jawaban ringkas seputar garansi, biaya transport Home Service, dan keamanan IMEI.
            </p>
          </div>

          <div className="mx-auto max-w-4xl space-y-3.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-lg border border-[#EAE0D5] bg-[#FFFDF9]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-normal text-[#2C221B] hover:bg-[#FAF7F2] sm:text-lg"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <Minus
                        className="h-5 w-5 shrink-0 text-[#8E6E46]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <Plus
                        className="h-5 w-5 shrink-0 text-[#625448]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                  {isOpen && (
                    <div>
                      <hr className="mx-5 border-[#EFE8DE]" />
                      <p className="px-5 py-4 text-sm font-light leading-relaxed text-[#625448] sm:text-[15px]">
                        {item.a}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <CodLocationsCarousel />
    </>
  )
}
