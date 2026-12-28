'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, ExternalLink, MapPin, MessageCircle, X } from 'lucide-react'
import { COD_LOCATIONS, type CodLocationPoint } from '@/data/locations'
import { STORE_CONTACT, buildWhatsAppUrl } from '@/config/store'
import { BexPhoneLogo } from './Navbar'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

export const CodLocationsCarousel: React.FC = () => {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [showAllLocations, setShowAllLocations] = useState(false)
  const [activeLoc, setActiveLoc] = useState<CodLocationPoint | null>(null)

  useEffect(() => {
    if (!activeLoc) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveLoc(null)
    }
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [activeLoc])

  const scrollByCards = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 440, behavior: 'smooth' })
  }

  const renderLocationCard = (loc: CodLocationPoint, widthClass: string) => (
    <SpotlightSurface
      key={loc.id}
      variant="light"
      className={`${widthClass} rounded-2xl border border-[#DFD3C3] bg-white p-5 shadow-[0_8px_24px_-16px_rgba(44,34,27,0.14)] transition-colors hover:border-[#8E6E46]`}
    >
      <div className="flex h-full flex-col justify-between">
        <div>
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E6DACB] bg-[#FAF7F2]">
              <BexPhoneLogo className="h-7 w-7" />
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[10px] font-medium tracking-wider text-[#725534] uppercase">
                {loc.badge}
              </span>
              <h3 className="mt-0.5 text-base font-semibold leading-snug text-[#2C221B]">
                {loc.name}
              </h3>
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs text-[#5A4C41] sm:text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6E46]" aria-hidden="true" />
            <span className="line-clamp-2">{loc.area}</span>
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0E8DC] pt-3 text-xs">
            <span className="font-medium text-[#725534]">{loc.etaLabel}</span>
            <span className="font-mono text-[11px] text-[#5E5044]">{loc.hours.split('·')[1]?.trim() ?? loc.hours}</span>
          </div>
        </div>

        <div className="mt-4">
          <button
            type="button"
            onClick={() => setActiveLoc(loc)}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl border border-[#DFD3C3] bg-[#FAF7F2] px-4 text-sm font-semibold text-[#2C221B] transition-colors hover:border-[#3A2E26] hover:bg-[#3A2E26] hover:text-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
          >
            Lihat Detail Lokasi
          </button>
        </div>
      </div>
    </SpotlightSurface>
  )

  return (
    <section
      id="lokasi-toko"
      aria-labelledby="lokasi-toko-heading"
      className="scroll-mt-20 bg-[#FFFDF9] py-14 md:py-20"
    >
      <div className="mj-container">
        <RevealBlock className="mb-9 flex flex-col gap-4 md:mb-11 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
              Lokasi Toko &amp; Mitra COD
            </p>
            <h2
              id="lokasi-toko-heading"
              className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
            >
              Lokasi Toko &amp; Area Transaksi Terdekat
            </h2>
            <p className="mt-2.5 text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base">
              Datang langsung ke basecamp Bekasi atau jadwalkan pertemuan COD bersama tim kami di
              seluruh area Jabodetabek.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllLocations((prev) => !prev)}
            className="inline-flex min-h-[44px] w-fit shrink-0 items-center justify-center rounded-xl border border-[#D6C6B2] bg-[#FAF7F2] px-5 text-sm font-semibold text-[#2C221B] transition-colors hover:border-[#8E6E46] hover:text-[#725534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
          >
            {showAllLocations
              ? 'Tampilkan Mode Geser'
              : `Lihat Seluruh Lokasi (${COD_LOCATIONS.length})`}
          </button>
        </RevealBlock>

        {showAllLocations ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {COD_LOCATIONS.map((loc) => renderLocationCard(loc, 'w-full'))}
          </div>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => scrollByCards(-1)}
              aria-label="Geser lokasi ke kiri"
              className="mj-carousel-arrow absolute -left-5 top-1/2 z-20 hidden -translate-y-1/2 lg:inline-flex"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>

            <div
              ref={scrollerRef}
              className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
            >
              {COD_LOCATIONS.map((loc) =>
                renderLocationCard(loc, 'w-[86%] shrink-0 snap-start sm:w-[62%] md:w-[46%] lg:w-[32%]'),
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollByCards(1)}
              aria-label="Geser lokasi ke kanan"
              className="mj-carousel-arrow absolute -right-5 top-1/2 z-20 hidden -translate-y-1/2 lg:inline-flex"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Location Detail Modal */}
      {activeLoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="location-detail-title"
          onClick={() => setActiveLoc(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A1410]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-t-3xl border border-[#DFD3C3] bg-[#FFFDF9] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EFE6DA] px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-wider text-[#725534] uppercase">
                  {activeLoc.badge}
                </p>
                <h3
                  id="location-detail-title"
                  className="font-editorial mt-0.5 text-2xl font-semibold text-[#2C221B]"
                >
                  {activeLoc.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLoc(null)}
                aria-label="Tutup detail lokasi"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAE0D5] text-[#5A4C41] hover:bg-[#F3ECE2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <div className="space-y-2.5 rounded-2xl border border-[#EFE6DA] bg-[#FAF7F2] p-4 text-sm text-[#5A4C41]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6E46]" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-[#2C221B]">Cakupan Area:</strong>{' '}
                    {activeLoc.id === 'basecamp-bekasi'
                      ? STORE_CONTACT.basecampAddress
                      : activeLoc.area}
                  </span>
                </p>
                <p className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6E46]" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-[#2C221B]">Jam Layanan:</strong>{' '}
                    {activeLoc.hours}
                  </span>
                </p>
                <p className="text-xs text-[#5E5044]">
                  {activeLoc.etaLabel} · {activeLoc.transportNote}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a
                  href={buildWhatsAppUrl(activeLoc.waText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2C221B] px-4 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#3A2E26]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Jadwalkan via WA</span>
                </a>
                <a
                  href={activeLoc.mapsUrl ?? STORE_CONTACT.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#DFD3C3] bg-white px-4 text-sm font-semibold text-[#2C221B] transition-colors hover:border-[#8E6E46] hover:text-[#725534]"
                >
                  <span>Buka Google Maps</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
