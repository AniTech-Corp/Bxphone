import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { STORE_NAME } from '@/config/store'
import { Navbar } from '@/components/Navbar'
import { ServiceBookingSection } from '@/components/ServiceBookingSection'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export const metadata: Metadata = {
  title: `Servis & Home Service Panggilan — ${STORE_NAME}`,
  description:
    'Kalkulator estimasi biaya ganti baterai, LCD, backdoor, charging port, dan booking Home Service HP panggilan area Bekasi & Jabodetabek.',
}

export default function ServisPage() {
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
        <ServiceBookingSection />
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
