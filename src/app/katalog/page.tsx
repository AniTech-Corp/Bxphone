import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import { STORE_NAME } from '@/config/store'
import { Navbar } from '@/components/Navbar'
import { KatalogClient } from '@/components/KatalogClient'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export const metadata: Metadata = {
  title: `Beli Unit Ready | ${STORE_NAME}`,
  description:
    'Katalog HP, MacBook, laptop, iPad, dan audio baru segel maupun bekas terkurasi bergaransi toko di area Bekasi & Jabodetabek.',
}

export default function KatalogPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mj-container py-20 text-sm font-light text-[#625448]">
              Memuat katalog...
            </div>
          }
        >
          <KatalogClient />
        </Suspense>
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
