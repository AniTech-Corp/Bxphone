'use client'

import React, { useState } from 'react'
import { Navbar } from '@/components/Navbar'
import { HeroSearchSection } from '@/components/HeroSearchSection'
import { CodLocationsCarousel } from '@/components/CodLocationsCarousel'
import { HowItWorksSection } from '@/components/HowItWorksSection'
import { CategoryCircleStrip } from '@/components/CategoryCircleStrip'
import { ServiceMethodsSection } from '@/components/ServiceMethodsSection'
import { BrandGridSection } from '@/components/BrandGridSection'
import { MidPromoBanner } from '@/components/MidPromoBanner'
import { WhyUsAndAboutSection } from '@/components/WhyUsAndAboutSection'
import { TestimonialsSection } from '@/components/TestimonialsSection'
import { FaqAndSeoLinksSection } from '@/components/FaqAndSeoLinksSection'
import { GuidesCarouselSection } from '@/components/GuidesCarouselSection'
import { FooterAndFloatingWa } from '@/components/FooterAndFloatingWa'

export type TradeMode = 'beli' | 'jual'

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2] text-[#2C221B]">
      {/* A. Header Navigation */}
      <Navbar />

      <main className="flex-1">
        {/* B. Hero Section */}
        <HeroSearchSection searchQuery={searchQuery} onSearchChange={setSearchQuery} />

        {/* C. Lokasi Toko Terdekat */}
        <CodLocationsCarousel />

        {/* D. Cara Kerja Penjualan */}
        <HowItWorksSection />

        {/* E. Kategori Gadget */}
        <CategoryCircleStrip />

        {/* F. Pilihan Metode Penjualan (Trade-In & Cash Out) */}
        <ServiceMethodsSection />

        {/* G. Pilihan Merek Gadget */}
        <BrandGridSection />

        {/* H. Promotional CTA Banner */}
        <MidPromoBanner />

        {/* I. Keunggulan Layanan */}
        <WhyUsAndAboutSection />

        {/* J. Social Proof & Testimoni (sementara) */}
        <TestimonialsSection />

        {/* K. Frequently Asked Questions (FAQ) */}
        <FaqAndSeoLinksSection />

        {/* L. Artikel & Informasi Gadget */}
        <GuidesCarouselSection />
      </main>

      {/* M. Footer */}
      <FooterAndFloatingWa />
    </div>
  )
}
