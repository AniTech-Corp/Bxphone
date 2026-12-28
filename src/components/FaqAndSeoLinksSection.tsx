'use client'

import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle, Minus, Plus } from 'lucide-react'
import { STORE_NAME, buildWhatsAppUrl } from '@/config/store'
import { RevealBlock } from './MotionPrimitives'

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
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FAF7F2] py-14 md:py-20"
    >
      <div className="mj-container">
        {/* Asymmetric 2-Column Editorial Split (Breaks Monotonous Center Stack) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <RevealBlock className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
              Bantuan &amp; FAQ
            </p>
            <h2
              id="faq-heading"
              className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[44px]"
            >
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-3 text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base">
              Jawaban ringkas seputar proses penjualan, penentuan harga, pencairan dana, dan
              keamanan data pribadi.
            </p>

            <div className="mt-6 rounded-2xl border border-[#DFD3C3] bg-[#F4ECE1] p-5">
              <p className="text-sm font-semibold text-[#2C221B]">Masih ada pertanyaan khusus?</p>
              <p className="mt-1 text-xs font-light leading-relaxed text-[#5A4C41]">
                Admin siap membantu cek kondisi perangkat minus atau jadwal COD area Jabodetabek.
              </p>
              <a
                href={waHelpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[42px] items-center gap-2 text-sm font-semibold text-[#725534] underline-offset-4 hover:text-[#2C221B] hover:underline"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Tanya Admin via WhatsApp</span>
              </a>
            </div>
          </RevealBlock>

          <div className="space-y-3 lg:col-span-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx
              return (
                <div
                  key={item.q}
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-[#C9B49A] bg-[#FFFDF9] shadow-[0_8px_24px_-18px_rgba(44,34,27,0.16)]'
                      : 'border-[#E5D9CA] bg-[#FFFDF9] hover:border-[#C9B49A]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex min-h-[66px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#2C221B] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#725534] sm:px-6 sm:text-base"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-[#8E6E46] bg-[#8E6E46] text-white'
                          : 'border-[#DFD3C3] bg-[#FAF7F2] text-[#5A4C41]'
                      }`}
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                      )}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <hr className="mx-5 border-[#EFE6DA] sm:mx-6" />
                        <p className="px-5 py-4 text-sm font-light leading-relaxed text-[#5A4C41] sm:px-6 sm:text-[15px]">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
