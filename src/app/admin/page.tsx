import React, { Suspense } from 'react'
import type { Metadata } from 'next'
import { STORE_NAME } from '@/config/store'
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient'

export const metadata: Metadata = {
  title: `Dashboard Admin | ${STORE_NAME}`,
  description:
    'Panel internal BexPhone untuk mengelola lead masuk, katalog unit, tarif servis, konten, dan koneksi webhook Jarvis.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 text-sm text-[#5A4C41]">
          Menyiapkan dashboard admin BexPhone...
        </div>
      }
    >
      <AdminDashboardClient />
    </Suspense>
  )
}
