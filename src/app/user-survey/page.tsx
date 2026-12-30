import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import { STORE_NAME } from '@/config/store'
import { Navbar } from '@/components/Navbar'
import { UserSurveyClient } from '@/components/UserSurveyClient'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export const metadata: Metadata = {
  title: `Survei Kondisi Perangkat | ${STORE_NAME}`,
  description:
    'Isi survei singkat kondisi fisik, layar, fungsi, baterai, dan kelengkapan perangkat untuk mendapatkan estimasi harga jual atau tukar tambah via WhatsApp.',
}

export default function UserSurveyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-3xl px-4 py-20 text-sm text-[#625448] sm:px-6">
              Memuat survei kondisi...
            </div>
          }
        >
          <UserSurveyClient />
        </Suspense>
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
