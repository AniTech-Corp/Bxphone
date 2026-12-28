'use client'

import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, X } from 'lucide-react'
import { GUIDE_ARTICLES, type GuideArticle } from '@/data/articles'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

const GUIDE_THUMBNAILS: Record<string, string> = {
  'checklist-jual-tukar-tambah': '/images/articles/guide-tradein.jpg',
  'cara-baca-3utools': '/images/articles/guide-qc.jpg',
  'bedanya-ibox-inter-sein': '/images/articles/guide-service.jpg',
  'kapan-ganti-baterai': '/images/articles/guide-service.jpg',
}

export const GuidesCarouselSection: React.FC = () => {
  const [activeArticle, setActiveArticle] = useState<GuideArticle | null>(null)

  useEffect(() => {
    if (!activeArticle) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null)
    }
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [activeArticle])

  const featuredGuides = [GUIDE_ARTICLES[3], GUIDE_ARTICLES[0], GUIDE_ARTICLES[1]].filter(Boolean)

  return (
    <section
      id="artikel"
      aria-labelledby="artikel-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FFFDF9] py-14 md:py-20"
    >
      <div className="mj-container">
        <RevealBlock className="mb-10 text-center md:mb-12">
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
            Artikel &amp; Informasi Gadget
          </p>
          <h2
            id="artikel-heading"
            className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
          >
            Panduan &amp; Wawasan Pasar Elektronik
          </h2>
          <p className="mj-subtitle mx-auto mt-2.5 max-w-2xl text-sm sm:text-base">
            Tips menjaga harga jual perangkat, cara membaca laporan cek fisik, dan informasi pasar
            gadget bekas.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredGuides.map((art, idx) => (
            <RevealBlock key={art.id} delay={idx * 0.08}>
              <article className="h-full">
                <SpotlightSurface
                  variant="light"
                  className="group flex h-full flex-col rounded-3xl border border-[#DFD3C3] bg-white shadow-[0_10px_28px_-18px_rgba(44,34,27,0.14)] transition-all hover:border-[#8E6E46]"
                >
                  <button
                    type="button"
                    onClick={() => setActiveArticle(art)}
                    aria-label={`Baca artikel: ${art.title}`}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3ECE2]"
                  >
                    <img
                      src={GUIDE_THUMBNAILS[art.id] ?? '/images/articles/guide-qc.jpg'}
                      alt={art.title}
                      width={420}
                      height={262}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-mono text-[11px] font-medium text-[#725534]">
                        {art.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#5E5044]">
                        <Calendar className="h-3.5 w-3.5 text-[#8E6E46]" aria-hidden="true" />
                        <span>{art.publishedAt}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveArticle(art)}
                      className="mt-3.5 text-left"
                    >
                      <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[#2C221B] transition-colors group-hover:text-[#725534] sm:text-lg">
                        {art.title}
                      </h3>
                    </button>
                    <p className="mt-2 line-clamp-3 text-sm font-light leading-relaxed text-[#5A4C41]">
                      {art.excerpt}
                    </p>

                    <button
                      type="button"
                      onClick={() => setActiveArticle(art)}
                      className="mt-auto inline-flex min-h-[44px] items-center pt-3 text-sm font-semibold text-[#725534] transition-colors hover:text-[#2C221B]"
                    >
                      Baca selengkapnya →
                    </button>
                  </div>
                </SpotlightSurface>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-modal-title"
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#1A1410]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
            onClick={() => setActiveArticle(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl border border-[#DFD3C3] bg-[#FFFDF9] shadow-2xl sm:rounded-3xl"
            >
              <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#EFE8DE] bg-[#FFFDF9] px-5 py-4 sm:px-6">
                <div>
                  <p className="font-mono text-[11px] font-medium text-[#725534]">
                    {activeArticle.category} · {activeArticle.publishedAt} · {activeArticle.readTime}
                  </p>
                  <h3
                    id="guide-modal-title"
                    className="font-editorial mt-1 text-2xl font-semibold leading-snug text-[#2C221B]"
                  >
                    {activeArticle.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveArticle(null)}
                  aria-label="Tutup artikel"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAE0D5] text-[#5A4C41] hover:bg-[#F3ECE2]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-5 p-5 sm:p-6">
                <p className="text-sm leading-relaxed text-[#5A4C41] sm:text-[15px]">
                  {activeArticle.excerpt}
                </p>
                {activeArticle.sections.map((sec) => (
                  <div key={sec.heading}>
                    <h4 className="text-base font-semibold text-[#2C221B]">{sec.heading}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5A4C41] sm:text-[15px]">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
