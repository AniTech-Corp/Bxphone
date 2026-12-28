import type { Metadata } from 'next'
import { Cormorant_Garamond, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import { STORE_NAME, STORE_TAGLINE } from '@/config/store'
import './globals.css'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
})

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: `${STORE_NAME} — ${STORE_TAGLINE}`,
  description:
    'Platform jual beli gadget bekas terkurasi, tukar tambah cepat, dan servis HP panggilan area Bekasi dan Jabodetabek.',
  keywords: [
    'jual beli hp bekas jabodetabek',
    'jual gadget bekas harga terbaik',
    'iphone bekas ibox bekasi',
    'servis hp panggilan jabodetabek',
    'tukar tambah hp dan laptop bekas',
    'BexPhone',
  ],
  openGraph: {
    title: `${STORE_NAME} — ${STORE_TAGLINE}`,
    description:
      'Jual gadget lama dengan estimasi harga transparan, tukar tambah COD, unit baru & bekas bergaransi, plus servis panggilan Jabodetabek.',
    type: 'website',
    locale: 'id_ID',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${cormorant.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FAF7F2] font-sans text-[16px] text-[#2C221B] antialiased selection:bg-[#8E6E46]/20 selection:text-[#2C221B]"
      >
        {children}
      </body>
    </html>
  )
}
