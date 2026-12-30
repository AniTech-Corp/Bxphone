import type { Metadata } from 'next'
import { STORE_NAME } from '@/config/store'
import { Navbar } from '@/components/Navbar'
import { ServiceBookingSection } from '@/components/ServiceBookingSection'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export const metadata: Metadata = {
  title: `Servis & Home Service | ${STORE_NAME}`,
  description:
    'Estimasi biaya ganti baterai, LCD, backdoor, charging port, dan booking servis HP panggilan area Bekasi & Jabodetabek.',
}

export default function ServisPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      <Navbar />
      <main className="flex-1">
        <ServiceBookingSection />
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
