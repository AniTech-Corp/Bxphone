'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

export const MidPromoBanner: React.FC = () => {
  return (
    <section aria-labelledby="promo-cta-heading" className="bg-[#FFFDF9] py-8 sm:py-12">
      <div className="mj-container">
        <RevealBlock>
          <SpotlightSurface
            variant="dark"
            className="rounded-3xl border border-[#4A3B31] bg-[#2C221B] px-6 py-11 text-[#FAF7F2] shadow-[0_28px_60px_-28px_rgba(44,34,27,0.55)] sm:px-10 sm:py-14 lg:px-14"
          >
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#E6C99E] uppercase">
                  Estimasi Harga Cepat
                </p>
                <h2
                  id="promo-cta-heading"
                  className="font-editorial mt-3 text-3xl font-semibold leading-[1.04] text-[#FAF7F2] sm:text-4xl lg:text-[48px]"
                >
                  Cari Tahu Harga Jual Gadget Lamamu{' '}
                  <span className="italic text-[#E6C99E]">Sekarang</span>
                </h2>
                <p className="mt-4 max-w-xl text-sm font-light leading-relaxed text-[#DFD2C2] sm:text-base">
                  Masukkan merek, model, dan kondisi perangkatmu. Tim kami kirimkan penawaran
                  transparan dalam 5 menit, bisa pilih jual tunai atau tukar tambah tanpa komitmen.
                </p>

                <div className="mt-8">
                  <Link
                    href="/jual-hp"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FAF7F2] px-7 text-sm font-semibold text-[#2C221B] transition-all hover:-translate-y-0.5 hover:bg-[#EFE5D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C99E] sm:text-base"
                  >
                    <span>Cek Estimasi Harga</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="relative flex justify-center lg:col-span-5">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 m-auto h-56 w-56 rounded-full bg-[#8E6E46]/25 blur-3xl"
                />
                <div className="relative z-10 w-full max-w-[380px]">
                  <img
                    src="/images/mid-banner-devices.jpg"
                    alt="Komposisi perangkat smartphone yang siap dinilai harganya"
                    width={380}
                    height={285}
                    loading="lazy"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(ellipse 68% 68% at 50% 52%, #000 52%, rgba(0,0,0,0.65) 74%, transparent 96%)',
                      maskImage:
                        'radial-gradient(ellipse 68% 68% at 50% 52%, #000 52%, rgba(0,0,0,0.65) 74%, transparent 96%)',
                    }}
                    className="h-auto w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </SpotlightSurface>
        </RevealBlock>
      </div>
    </section>
  )
}
