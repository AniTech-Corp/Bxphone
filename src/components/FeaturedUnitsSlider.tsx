'use client'

import React, { useMemo, useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { PHONE_PRODUCTS, type PhoneProduct } from '@/data/products'
import { UnitCard } from './UnitCard'

interface FeaturedUnitsSliderProps {
  onInspectUnit: (unit: PhoneProduct) => void
  wishlist: string[]
  onToggleWishlist: (id: string) => void
}

export const FeaturedUnitsSlider: React.FC<FeaturedUnitsSliderProps> = ({
  onInspectUnit,
  wishlist,
  onToggleWishlist,
}) => {
  const scrollerRef = useRef<HTMLDivElement>(null)

  const featuredUnits = useMemo(
    () =>
      [...PHONE_PRODUCTS]
        .filter((u) => u.stockStatus === 'Ready')
        .sort((a, b) => (a.popularRank ?? 99) - (b.popularRank ?? 99))
        .slice(0, 6),
    [],
  )

  const scrollByCards = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })
  }

  return (
    <section className="bg-[#FFFDF9] py-12 sm:py-16">
      <div className="mj-container">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold leading-tight text-[#2C221B] sm:text-3xl md:text-[34px]">
              Unit Bekas Terlaris
            </h2>
            <p className="mj-subtitle mt-1.5 text-sm sm:text-base">
              Pilihan seri iPhone &amp; Samsung paling banyak dicari minggu ini.
            </p>
          </div>
          <a
            href="/katalog"
            className="text-sm font-medium text-[#725534] underline decoration-[#8E6E46]/40 underline-offset-4 hover:text-[#2C221B]"
          >
            Lihat semua stok
          </a>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            aria-label="Geser unit terlaris ke kiri"
            className="mj-carousel-arrow absolute -left-3 top-1/2 z-10 hidden -translate-y-1/2 lg:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            ref={scrollerRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {featuredUnits.map((unit) => (
              <div key={unit.id} className="w-[265px] shrink-0 snap-start sm:w-[285px]">
                <UnitCard
                  product={unit}
                  onInspect={onInspectUnit}
                  saved={wishlist.includes(unit.id)}
                  onToggleSave={onToggleWishlist}
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollByCards(1)}
            aria-label="Geser unit terlaris ke kanan"
            className="mj-carousel-arrow absolute -right-3 top-1/2 z-10 hidden -translate-y-1/2 lg:inline-flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  )
}
