import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import { STORE_NAME } from '@/config/store'
import { Navbar } from '@/components/Navbar'
import { SellDevicePickerClient } from '@/components/SellDevicePickerClient'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export const metadata: Metadata = {
  title: `Jual HP, Tablet & Laptop | ${STORE_NAME}`,
  description:
    'Pilih kategori, merek, dan model HP, iPad, MacBook, atau laptop kamu lalu lanjutkan ke survei kondisi singkat untuk estimasi harga jual.',
}

export default function JualHpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      <Navbar />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mj-container py-20 text-sm text-[#625448]">
              Memuat daftar perangkat...
            </div>
          }
        >
          <SellDevicePickerClient />
        </Suspense>
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
