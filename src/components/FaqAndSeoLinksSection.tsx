'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, Minus, Plus } from 'lucide-react'
import { STORE_NAME, buildWhatsAppUrl } from '@/config/store'

const FAQ_ITEMS = [
  {
    q: 'Bagaimana cara menjual gadget?',
    a: 'Pilih kategori atau cari model perangkatmu di halaman utama, lalu isi detail kondisi fisik, kapasitas penyimpanan, dan kelengkapan di formulir Jual Gadget. Tim kami mengirim estimasi awal dalam 5 menit, kemudian kamu cukup menjadwalkan pemeriksaan di basecamp Bekasi atau via COD.',
  },
  {
    q: 'Bagaimana menentukan harga perangkat?',
    a: 'Penawaran dihitung secara transparan berdasarkan model, kapasitas memori, status garansi resmi (iBox, SEIN, Resmi ID, atau Ex-Inter), kesehatan baterai (BH%), kelengkapan dus/aksesoris, serta kondisi layar dan bodi saat pengecekan fisik.',
  },
  {
    q: 'Gadget apa saja yang bisa dijual?',
    a: 'Kami menerima smartphone (iPhone, Samsung, Xiaomi, OPPO, vivo, POCO, realme), tablet (iPad & Galaxy Tab), laptop (MacBook, Lenovo, ASUS, HP, Acer, Dell), smartwatch, earbuds/headphone, gaming console, kamera, serta perangkat elektronik populer lainnya.',
  },
  {
    q: 'Bagaimana proses pembayaran?',
    a: 'Setelah pemeriksaan fisik selesai dan harga final disepakati bersama, pembayaran langsung diproses saat itu juga melalui transfer bank instan (BCA, Mandiri, BRI, BNI, atau QRIS/e-wallet) maupun uang tunai sesuai pilihanmu.',
  },
  {
    q: 'Apakah perangkat dengan kondisi rusak bisa dijual?',
    a: 'Ya, perangkat dengan minus ringan hingga kerusakan tertentu (seperti layar retak, baterai drop, kaca belakang pecah, atau batangan tanpa dus) tetap bisa ditaksir selama masih menyala atau sumber kepemilikannya jelas serta bebas kunci iCloud/FRP.',
  },
  {
    q: 'Bagaimana keamanan data pribadi pengguna?',
    a: 'Keamanan data menjadi prioritas utama. Sebelum serah terima unit, tim kami membantu proses backup seperlunya, keluar dari akun iCloud/Google, lalu melakukan factory reset tuntas langsung di depan matamu agar seluruh data pribadi terhapus permanen.',
  },
]

export const FaqAndSeoLinksSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const waHelpUrl = buildWhatsAppUrl(
    `Halo ${STORE_NAME}, saya punya pertanyaan sebelum menjual gadget saya.`,
  )

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FAF7F2] py-12 sm:py-20 lg:py-24"
    >
      <div className="mj-container">
        <div className="mx-auto max-w-3xl">
          {/* Static Centered Header (Never Scrolls Along) */}
          <div className="text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#725534]">
              Bantuan &amp; FAQ
            </p>
            <h2
              id="faq-heading"
              className="font-editorial mt-3 text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-[1.12] text-[#2C221B]"
            >
              Pertanyaan yang sering diajukan.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-sm font-light leading-[1.7] text-[#5A4C41]">
              Jawaban ringkas seputar estimasi harga, pembayaran, dan penghapusan data pribadi.
            </p>
          </div>

          {/* Centered Open Hairline Accordion */}
          <div className="mt-10 divide-y divide-[#DFD3C3] border-y border-[#DFD3C3]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[64px] w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-[#725534]"
                  >
                    <span className="text-[15px] font-semibold leading-snug text-[#2C221B] sm:text-base">
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-7 w-7 shrink-0 items-center justify-center text-[#725534]"
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" strokeWidth={2.2} />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={2.2} />
                      )}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 pr-2 text-sm leading-relaxed text-[#5A4C41] sm:pr-10">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>

          {/* Centered WhatsApp Help Line */}
          <div className="mt-8 text-center">
            <p className="text-sm text-[#5A4C41]">
              Masih punya pertanyaan lain?{' '}
              <a
                href={waHelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#725534] underline decoration-[#C9B49A] underline-offset-4 transition-colors hover:text-[#2C221B] hover:decoration-[#2C221B]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Tanya Admin via WhatsApp</span>
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
