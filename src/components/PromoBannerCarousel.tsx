'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { HERO_PROMO_BANNERS, type PromoBannerSlide } from '@/data/banners'
import { type PhoneBrand, type PhoneSeriesCategory } from '@/data/products'

interface PromoBannerCarouselProps {
  onFilterTrigger?: (opts: {
    brand?: 'Semua' | PhoneBrand
    series?: 'Semua' | PhoneSeriesCategory
  }) => void
}

export const PromoBannerCarousel: React.FC<PromoBannerCarouselProps> = ({ onFilterTrigger }) => {
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const total = HERO_PROMO_BANNERS.length

  useEffect(() => {
    if (paused) return
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % total)
    }, 5500)
    return () => window.clearInterval(timer)
  }, [paused, total])

  const goPrev = () => setIndex((prev) => (prev - 1 + total) % total)
  const goNext = () => setIndex((prev) => (prev + 1) % total)

  const handleSlideClick = (slide: PromoBannerSlide) => {
    if (slide.href) {
      router.push(slide.href)
      return
    }
    if (slide.filterAction) {
      if (onFilterTrigger) {
        onFilterTrigger(slide.filterAction)
      }
      const params = new URLSearchParams()
      if (slide.filterAction.brand && slide.filterAction.brand !== 'Semua') {
        params.set('brand', slide.filterAction.brand)
      }
      if (slide.filterAction.series && slide.filterAction.series !== 'Semua') {
        params.set('series', slide.filterAction.series)
      }
      const qs = params.toString()
      router.push(qs ? `/katalog?${qs}` : '/katalog')
    }
  }

  return (
    <section
      aria-label="Promo & iklan unggulan BexPhone"
      className="bg-[#FFFDF9] pb-2 pt-0 md:pb-5 md:pt-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Exact MauJual Banner Width: edge-to-edge on mobile, 1152x384 (3:1) inside max-w-7xl on desktop */}
      <div className="mx-auto max-w-[1280px] md:px-8 lg:px-16">
        <div
          className="relative"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
            const delta = touchStartX.current - endX
            if (delta > 45) goNext()
            else if (delta < -45) goPrev()
            touchStartX.current = null
          }}
        >
          <div className="overflow-hidden bg-[#F3ECE2] md:rounded-xl">
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${index * 100}%)` }}
            >
              {HERO_PROMO_BANNERS.map((slide, i) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => handleSlideClick(slide)}
                  aria-label={slide.alt}
                  className="relative block aspect-[16/9] w-full shrink-0 overflow-hidden text-left md:aspect-[3/1]"
                >
                  <picture>
                    <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                    <img
                      src={slide.desktopImage}
                      alt={slide.alt}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      className="h-full w-full object-cover"
                    />
                  </picture>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={goPrev}
            aria-label="Slide promo sebelumnya"
            className="mj-carousel-arrow absolute -left-5 top-1/2 z-10 hidden -translate-y-1/2 lg:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Slide promo berikutnya"
            className="mj-carousel-arrow absolute -right-5 top-1/2 z-10 hidden -translate-y-1/2 lg:inline-flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Pilih slide promo"
          className="mt-2 flex items-center justify-center gap-1"
        >
          {HERO_PROMO_BANNERS.map((slide, i) => {
            const active = i === index
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Tampilkan promo ${slide.title}`}
                onClick={() => setIndex(i)}
                className="flex h-8 items-center justify-center px-1.5"
              >
                <span
                  className={`block h-2 rounded-full transition-all ${
                    active ? 'w-5 bg-[#8E6E46]' : 'w-2 bg-[#DACBB8] hover:bg-[#B8A188]'
                  }`}
                />
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
