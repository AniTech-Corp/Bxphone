import type { Metadata } from 'next'
import { JetBrains_Mono, Manrope } from 'next/font/google'
import { STORE_NAME, STORE_TAGLINE } from '@/config/store'
import { ShopProvider } from '@/components/ShopContext'
import './globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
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
      className={`${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#FAF7F2] font-sans text-[16px] text-[#2C221B] antialiased selection:bg-[#8E6E46]/20 selection:text-[#2C221B]"
      >
        <ShopProvider>{children}</ShopProvider>
      </body>
    </html>
  )
}
