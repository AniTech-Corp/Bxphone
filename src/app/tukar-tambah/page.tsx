import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import { STORE_NAME } from '@/config/store'
import { Navbar } from '@/components/Navbar'
import { TukarTambahClient } from '@/components/TukarTambahClient'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export const metadata: Metadata = {
  title: `Tukar Tambah Online | ${STORE_NAME}`,
  description:
    'Pilih unit HP, MacBook, atau iPad pengganti lalu cek estimasi tukar tambah gadget lama kamu langsung secara online.',
}

export default function TukarTambahPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mj-container py-20 text-sm text-[#625448]">
              Memuat pilihan tukar tambah...
            </div>
          }
        >
          <TukarTambahClient />
        </Suspense>
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
