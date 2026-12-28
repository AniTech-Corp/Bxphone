'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Play, Star, X } from 'lucide-react'
import {
  CUSTOMER_TESTIMONIALS,
  VIDEO_REVIEW_STORIES,
  type VideoReviewStory,
} from '@/data/testimonials'
import { STORE_NAME } from '@/config/store'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

export const TestimonialsSection: React.FC = () => {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [activeVideo, setActiveVideo] = useState<VideoReviewStory | null>(null)

  useEffect(() => {
    if (!activeVideo) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null)
    }
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [activeVideo])

  if (CUSTOMER_TESTIMONIALS.length === 0) return null

  const scrollReviews = (dir: -1 | 1) => {
    scrollerRef.current?.scrollBy({ left: dir * 380, behavior: 'smooth' })
  }

  return (
    <section
      id="testimoni"
      aria-labelledby="testimoni-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FFFDF9] py-14 md:py-20"
    >
      <div className="mj-container">
        {/* Header + Preview Rating Summary */}
        <RevealBlock className="mb-10 flex flex-col gap-5 md:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
              Ulasan &amp; Cerita Pengguna
            </p>
            <h2
              id="testimoni-heading"
              className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
            >
              Pengalaman Jual Gadget di {STORE_NAME}
            </h2>
            <p className="mt-2 text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base">
              Cerita transaksi pengguna yang memilih jual tunai maupun tukar tambah di area
              Jabodetabek.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DFD3C3] bg-[#FAF7F2] px-4 py-3">
            <div className="flex items-center gap-1 text-[#8E6E46]" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <div className="text-xs sm:text-sm">
              <span className="font-mono font-semibold text-[#2C221B] tabular-nums">5.0 / 5.0</span>
              <span className="ml-2 text-[#5E5044]">
                Contoh tampilan sementara · siap diganti data asli
              </span>
            </div>
          </div>
        </RevealBlock>

        {/* Video Review / Pengalaman Pengguna (2 Cards) */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {VIDEO_REVIEW_STORIES.map((vid, idx) => (
            <RevealBlock key={vid.id} delay={idx * 0.08}>
              <button
                type="button"
                onClick={() => setActiveVideo(vid)}
                className="group block h-full w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
              >
                <SpotlightSurface
                  variant="light"
                  className="h-full rounded-3xl border border-[#DFD3C3] bg-white shadow-[0_10px_28px_-18px_rgba(44,34,27,0.14)] transition-colors group-hover:border-[#8E6E46]"
                >
                  <div className="flex h-full flex-col sm:flex-row">
                    <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#2C221B] sm:aspect-auto sm:w-52">
                      <img
                        src={vid.thumbnailUrl}
                        alt={vid.title}
                        width={240}
                        height={160}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-[#2C221B]/35">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-[#FAF7F2]/90 text-[#2C221B] shadow-md backdrop-blur-xs transition-transform group-hover:scale-110">
                          <Play className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true" />
                        </span>
                      </div>
                      <span className="absolute bottom-2.5 right-2.5 rounded-md bg-[#2C221B]/85 px-2 py-0.5 font-mono text-[11px] font-medium text-[#FAF7F2] tabular-nums">
                        {vid.duration}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <p className="font-mono text-[11px] font-medium text-[#725534]">
                          {vid.creatorLabel}
                        </p>
                        <h3 className="mt-1.5 text-base font-semibold leading-snug text-[#2C221B] group-hover:text-[#725534]">
                          {vid.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-xs font-light leading-relaxed text-[#5A4C41] sm:text-sm">
                          {vid.summary}
                        </p>
                      </div>
                      <p className="mt-3 text-xs font-semibold text-[#725534]">
                        Lihat ringkasan cerita →
                      </p>
                    </div>
                  </div>
                </SpotlightSurface>
              </button>
            </RevealBlock>
          ))}
        </div>

        {/* Horizontal Carousel of Customer Testimonials */}
        <div className="relative mt-8">
          <button
            type="button"
            onClick={() => scrollReviews(-1)}
            aria-label="Geser testimoni ke kiri"
            className="mj-carousel-arrow absolute -left-5 top-1/2 z-20 hidden -translate-y-1/2 lg:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <div
            ref={scrollerRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {CUSTOMER_TESTIMONIALS.map((item) => (
              <article
                key={item.id}
                className="flex w-[86%] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#DFD3C3] bg-[#FAF7F2] p-6 sm:w-[62%] md:w-[46%] lg:w-[32%]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex items-center gap-0.5 text-[#8E6E46]"
                      aria-label={`Rating ${item.rating} dari 5`}
                    >
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      ))}
                    </div>
                    <span className="rounded-md bg-[#FFFDF9] px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wider text-[#725534] uppercase ring-1 ring-[#DFD3C3]">
                      {item.transactionType}
                    </span>
                  </div>

                  <p className="font-editorial mt-2 text-4xl leading-none text-[#C9B49A]" aria-hidden="true">
                    &ldquo;
                  </p>
                  <p className="-mt-1 text-sm font-light leading-relaxed text-[#2C221B]">
                    {item.quote}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-[#E6DACB] pt-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2C221B] text-sm font-semibold text-[#FAF7F2]">
                    {item.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#2C221B]">{item.name}</p>
                    <p className="truncate text-xs text-[#5E5044]">
                      {item.device} · {item.city}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scrollReviews(1)}
            aria-label="Geser testimoni ke kanan"
            className="mj-carousel-arrow absolute -right-5 top-1/2 z-20 hidden -translate-y-1/2 lg:inline-flex"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Short Editorial Company Information Card */}
        <RevealBlock className="mt-10 rounded-3xl border border-[#DFD3C3] bg-[#F4ECE1] px-6 py-7 sm:px-9 sm:py-8">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
                Tentang Perusahaan
              </p>
              <h3 className="font-editorial mt-1.5 text-2xl font-semibold text-[#2C221B] sm:text-3xl">
                Mengenal {STORE_NAME}
              </h3>
            </div>
            <p className="text-sm font-light leading-relaxed text-[#2C221B] sm:text-base lg:col-span-8">
              {STORE_NAME} adalah platform jual beli gadget bekas, tukar tambah, dan servis
              panggilan untuk wilayah Bekasi serta Jabodetabek. Kami membantu pemilik smartphone,
              laptop, tablet, dan perangkat elektronik lainnya mendapatkan nilai jual wajar lewat
              pemeriksaan transparan, penghapusan data aman, dan pencairan dana cepat.
            </p>
          </div>
        </RevealBlock>
      </div>

      {/* Video Story Preview Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-story-title"
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A1410]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-t-3xl border border-[#DFD3C3] bg-[#FFFDF9] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EFE6DA] px-5 py-4 sm:px-6">
              <div>
                <p className="font-mono text-[11px] font-medium text-[#725534]">
                  {activeVideo.creatorLabel} · {activeVideo.device}
                </p>
                <h3
                  id="video-story-title"
                  className="font-editorial mt-0.5 text-2xl font-semibold leading-snug text-[#2C221B]"
                >
                  {activeVideo.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Tutup cerita video"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAE0D5] text-[#5A4C41] hover:bg-[#F3ECE2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <div className="overflow-hidden rounded-2xl border border-[#EAE0D5] bg-[#2C221B]">
                <img
                  src={activeVideo.thumbnailUrl}
                  alt={activeVideo.title}
                  width={560}
                  height={300}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>
              <p className="text-sm leading-relaxed text-[#5A4C41]">{activeVideo.summary}</p>
              <ul className="space-y-2 rounded-2xl border border-[#EFE6DA] bg-[#FAF7F2] p-4 text-sm text-[#2C221B]">
                {activeVideo.highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8E6E46]"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-[#5E5044]">
                Catatan: slot ini adalah contoh pratinjau sementara dan siap disambungkan ke embed
                video pelanggan asli.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
