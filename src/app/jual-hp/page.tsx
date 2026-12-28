import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { STORE_NAME } from '@/config/store'
import { Navbar } from '@/components/Navbar'
import { TradeInSection } from '@/components/TradeInSection'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export const metadata: Metadata = {
  title: `Jual HP, MacBook & Laptop COD — ${STORE_NAME}`,
  description:
    'Jual cepat iPhone, Samsung, Xiaomi, MacBook & laptop bekas atau tukar tambah unit dengan taksiran transparan dan COD area Jabodetabek.',
}

export default function JualHpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      <Navbar />
      <main className="flex-1">
        <div className="mj-container pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-normal text-[#625448] transition-colors hover:text-[#8E6E46]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
        <Suspense fallback={<div className="mj-container py-12 text-sm text-[#625448]">Memuat form taksiran...</div>}>
          <TradeInSection />
        </Suspense>
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
