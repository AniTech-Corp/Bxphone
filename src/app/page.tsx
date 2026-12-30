import React from 'react'
import { Navbar } from '@/components/Navbar'
import { MaujualHome } from '@/components/MaujualHome'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export type TradeMode = 'beli' | 'jual'

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      <Navbar />
      <main className="flex-1">
        <MaujualHome />
      </main>
      <FooterAndFloatingWa />
    </div>
  )
}
