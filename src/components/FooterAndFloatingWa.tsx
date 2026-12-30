'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { Clock, ExternalLink, MapPin, MessageCircle, Phone, X } from 'lucide-react'
import { STORE_CONTACT, STORE_NAME, buildWhatsAppUrl } from '@/config/store'
import { BexPhoneLogo } from './Navbar'

type LegalDocType = 'privacy' | 'terms' | null

const LEGAL_CONTENT: Record<
  Exclude<LegalDocType, null>,
  { title: string; items: Array<{ heading: string; body: string }> }
> = {
  privacy: {
    title: `Kebijakan Privasi ${STORE_NAME}`,
    items: [
      {
        heading: '1. Data yang Dikumpulkan',
        body: 'Kami hanya mengumpulkan informasi yang kamu kirimkan secara sukarela untuk estimasi harga, penjadwalan COD, atau booking servis, seperti nama, nomor WhatsApp, tipe perangkat, dan area lokasi.',
      },
      {
        heading: '2. Penghapusan Data Perangkat',
        body: 'Setiap perangkat yang dijual atau ditukar tambah melalui BexPhone wajib melalui proses keluar akun (iCloud/Google) dan factory reset bersama pemilik agar data pribadi tidak tertinggal.',
      },
      {
        heading: '3. Penggunaan Informasi',
        body: 'Nomor kontak hanya digunakan untuk komunikasi transaksi dan garansi. Kami tidak memperjualbelikan atau membagikan data kontak pelanggan kepada pihak ketiga di luar kebutuhan layanan.',
      },
    ],
  },
  terms: {
    title: `Syarat & Ketentuan ${STORE_NAME}`,
    items: [
      {
        heading: '1. Estimasi & Pemeriksaan Fisik',
        body: 'Estimasi awal bersifat referensi berdasarkan informasi yang dikirimkan pengguna. Harga final ditentukan setelah pemeriksaan fisik dan fungsi dilakukan secara terbuka bersama di basecamp atau saat COD.',
      },
      {
        heading: '2. Kepemilikan Sah Perangkat',
        body: 'Penjual menjamin bahwa perangkat yang dijual atau ditukar tambah adalah milik sah, bukan barang hasil tindak pidana, dan bebas dari kunci aktivasi pihak ketiga.',
      },
      {
        heading: '3. Garansi & Nota Transaksi',
        body: 'Setiap pembelian unit maupun layanan servis dilengkapi nota tertulis resmi toko yang mencantumkan IMEI/nomor seri serta masa berlaku garansi.',
      },
    ],
  },
}

export const FooterAndFloatingWa: React.FC = () => {
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null)

  useEffect(() => {
    if (!legalDoc) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegalDoc(null)
    }
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [legalDoc])

  const waUrl = buildWhatsAppUrl(
    `Halo ${STORE_NAME}, saya ingin tanya estimasi jual gadget, stok unit, atau layanan servis di Jabodetabek.`,
  )

  return (
    <>
      {/* Deep Espresso Luxury Footer — Preserves Aurelia Palette */}
      <footer className="relative border-t border-[#4A3B31] bg-[#211914] pb-24 pt-16 text-[#FAF7F2] sm:pb-14">
        <div className="mj-container">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Brand & Description */}
            <div className="lg:col-span-4">
              <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5">
                <BexPhoneLogo className="h-9 w-9 shrink-0" />
                <span className="text-2xl font-semibold tracking-tight text-[#FAF7F2]">
                  bex<span className="text-[#E6C99E]">phone</span>
                </span>
              </Link>
              <p className="mt-3.5 max-w-sm text-sm font-light leading-relaxed text-[#DFD2C2]">
                Platform jual beli gadget bekas, tukar tambah, dan servis panggilan dengan
                pemeriksaan transparan dan pembayaran cepat di Bekasi serta Jabodetabek.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-medium text-[#E6C99E]">
                <a
                  href={STORE_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 hover:text-[#FAF7F2]"
                >
                  <span>Instagram</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={STORE_CONTACT.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 hover:text-[#FAF7F2]"
                >
                  <span>TikTok</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={STORE_CONTACT.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1 hover:text-[#FAF7F2]"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="lg:col-span-3">
              <h3 className="text-sm font-semibold text-[#FAF7F2]">Navigasi</h3>
              <ul className="mt-3 space-y-1 text-sm text-[#DFD2C2]">
                <li>
                  <Link href="/" className="inline-flex min-h-[40px] items-center hover:text-[#E6C99E]">
                    Beranda
                  </Link>
                </li>
                <li>
                  <Link href="/jual-hp" className="inline-flex min-h-[40px] items-center hover:text-[#E6C99E]">
                    Jual Langsung (Cash Out)
                  </Link>
                </li>
                <li>
                  <Link href="/tukar-tambah" className="inline-flex min-h-[40px] items-center hover:text-[#E6C99E]">
                    Tukar Tambah Online
                  </Link>
                </li>
                <li>
                  <Link href="/katalog" className="inline-flex min-h-[40px] items-center hover:text-[#E6C99E]">
                    Katalog Unit Beli
                  </Link>
                </li>
                <li>
                  <Link href="/servis" className="inline-flex min-h-[40px] items-center hover:text-[#E6C99E]">
                    Servis &amp; Home Service
                  </Link>
                </li>
                <li>
                  <Link href="/tentang" className="inline-flex min-h-[40px] items-center hover:text-[#E6C99E]">
                    Tentang Kami &amp; Garansi
                  </Link>
                </li>
                <li>
                  <Link href="/#faq" className="inline-flex min-h-[40px] items-center hover:text-[#E6C99E]">
                    Bantuan (FAQ)
                  </Link>
                </li>
              </ul>
            </div>

            {/* Office Address, Service Area & Contact */}
            <div className="lg:col-span-5">
              <h3 className="text-sm font-semibold text-[#FAF7F2]">
                Kantor, Area Pelayanan &amp; Kontak
              </h3>
              <ul className="mt-3.5 space-y-3 text-sm text-[#DFD2C2]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E6C99E]" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-[#FAF7F2]">Alamat Basecamp:</strong>{' '}
                    {STORE_CONTACT.basecampAddress}
                    <br />
                    <span className="text-xs text-[#DFD2C2]">
                      Area Pelayanan: {STORE_CONTACT.areaLayanan}
                    </span>
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-[#E6C99E]" aria-hidden="true" />
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center font-medium text-[#FAF7F2] underline-offset-4 hover:text-[#E6C99E] hover:underline"
                  >
                    WhatsApp {STORE_CONTACT.whatsappDisplay}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-[#E6C99E]" aria-hidden="true" />
                  <span>{STORE_CONTACT.hours}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#DFD2C2] sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {STORE_NAME}. Seluruh hak cipta dilindungi.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="inline-flex min-h-[40px] items-center text-[#DFD2C2] underline-offset-4 hover:text-[#E6C99E] hover:underline"
              >
                Kebijakan Privasi
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="inline-flex min-h-[40px] items-center text-[#DFD2C2] underline-offset-4 hover:text-[#E6C99E] hover:underline"
              >
                Syarat &amp; Ketentuan
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Legal Policy Modal (Privacy Policy / Terms) */}
      {legalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-doc-title"
          onClick={() => setLegalDoc(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-[#EAE0D5] bg-[#FFFDF9] text-[#2C221B] shadow-xl sm:rounded-2xl"
          >
            <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-[#EFE6DA] bg-[#FFFDF9] px-5 py-4 sm:px-6">
              <h3 id="legal-doc-title" className="text-lg font-semibold text-[#2C221B]">
                {LEGAL_CONTENT[legalDoc].title}
              </h3>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Tutup dokumen legal"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAE0D5] text-[#5A4C41] hover:bg-[#F3ECE2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              {LEGAL_CONTENT[legalDoc].items.map((item) => (
                <div key={item.heading}>
                  <h4 className="text-sm font-semibold text-[#2C221B] sm:text-base">
                    {item.heading}
                  </h4>
                  <p className="mt-1 text-sm font-light leading-relaxed text-[#5A4C41]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compact Circular Floating Chat Button */}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Chat WhatsApp ${STORE_NAME}`}
        title={`Chat WhatsApp ${STORE_NAME}`}
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#8E6E46] text-white shadow-lg transition-transform hover:scale-105 hover:bg-[#745835] sm:bottom-[max(1.25rem,env(safe-area-inset-bottom))] sm:right-[max(1.25rem,env(safe-area-inset-right))] sm:h-[52px] sm:w-[52px]"
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </a>
    </>
  )
}
