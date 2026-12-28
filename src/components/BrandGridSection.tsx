'use client'

import React from 'react'
import Link from 'next/link'
import { RevealBlock } from './MotionPrimitives'

interface BrandTile {
  id: string
  brand: string
  href: string
  logoSrc: string
  logoClassName: string
}

const BRAND_TILES: BrandTile[] = [
  { id: 'apple', brand: 'Apple', href: '/jual-hp?brand=Apple&model=Apple', logoSrc: '/images/brands/apple.svg', logoClassName: 'h-9 w-9 sm:h-10 sm:w-10' },
  { id: 'samsung', brand: 'Samsung', href: '/jual-hp?brand=Samsung&model=Samsung', logoSrc: '/images/brands/samsung.svg', logoClassName: 'h-14 w-24 sm:h-16 sm:w-28' },
  { id: 'xiaomi', brand: 'Xiaomi', href: '/jual-hp?brand=Xiaomi&model=Xiaomi', logoSrc: '/images/brands/xiaomi.svg', logoClassName: 'h-9 w-9 sm:h-10 sm:w-10' },
  { id: 'oppo', brand: 'OPPO', href: '/jual-hp?brand=OPPO&model=OPPO', logoSrc: '/images/brands/oppo.svg', logoClassName: 'h-12 w-20 sm:h-14 sm:w-24' },
  { id: 'vivo', brand: 'vivo', href: '/jual-hp?brand=vivo&model=vivo', logoSrc: '/images/brands/vivo.svg', logoClassName: 'h-12 w-20 sm:h-14 sm:w-24' },
  { id: 'realme', brand: 'realme', href: '/jual-hp?brand=realme&model=realme', logoSrc: '/images/brands/realme.svg', logoClassName: 'h-5 w-auto sm:h-6' },
  { id: 'poco', brand: 'POCO', href: '/jual-hp?brand=POCO&model=POCO', logoSrc: '/images/brands/poco.svg', logoClassName: 'h-5 w-auto sm:h-6' },
  { id: 'asus', brand: 'ASUS', href: '/jual-hp?device=MacBook+%2F+Laptop&brand=ASUS&model=ASUS', logoSrc: '/images/brands/asus.svg', logoClassName: 'h-12 w-24 sm:h-14 sm:w-28' },
  { id: 'lenovo', brand: 'Lenovo', href: '/jual-hp?device=MacBook+%2F+Laptop&brand=Lenovo&model=Lenovo', logoSrc: '/images/brands/lenovo.svg', logoClassName: 'h-12 w-24 sm:h-14 sm:w-28' },
  { id: 'hp', brand: 'HP', href: '/jual-hp?device=MacBook+%2F+Laptop&brand=HP&model=HP', logoSrc: '/images/brands/hp.svg', logoClassName: 'h-9 w-9 sm:h-10 sm:w-10' },
  { id: 'acer', brand: 'Acer', href: '/jual-hp?device=MacBook+%2F+Laptop&brand=Acer&model=Acer', logoSrc: '/images/brands/acer.svg', logoClassName: 'h-12 w-20 sm:h-14 sm:w-24' },
  { id: 'dell', brand: 'DELL', href: '/jual-hp?device=MacBook+%2F+Laptop&brand=DELL&model=DELL', logoSrc: '/images/brands/dell.svg', logoClassName: 'h-12 w-20 sm:h-14 sm:w-24' },
]

export const BrandGridSection: React.FC = () => {
  return (
    <section
      id="merek-gadget"
      aria-labelledby="merek-gadget-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FFFDF9] py-14 md:py-20"
    >
      <div className="mj-container">
        <RevealBlock className="mb-10 text-center md:mb-12">
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
            Pilihan Merek Gadget
          </p>
          <h2
            id="merek-gadget-heading"
            className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
          >
            Merek Populer yang Kami Terima
          </h2>
          <p className="mj-subtitle mx-auto mt-2.5 max-w-2xl text-sm sm:text-base">
            Pilih merek perangkatmu untuk langsung mengecek kisaran harga jualnya.
          </p>
        </RevealBlock>

        {/* Refero / Superdesign Unified Architectural Hairline Matrix */}
        <RevealBlock>
          <div className="overflow-hidden rounded-3xl border border-[#DFD3C3] bg-[#EAE0D5] shadow-[0_10px_30px_-20px_rgba(44,34,27,0.16)]">
            <div className="grid grid-cols-2 gap-px sm:grid-cols-4 lg:grid-cols-6">
              {BRAND_TILES.map((tile) => (
                <Link
                  key={tile.id}
                  href={tile.href}
                  aria-label={`Cek harga jual perangkat ${tile.brand}`}
                  className="group flex min-h-[96px] items-center justify-center bg-white px-5 transition-colors hover:bg-[#FAF7F2] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#725534] sm:min-h-[112px]"
                >
                  <img
                    src={tile.logoSrc}
                    alt={tile.brand}
                    loading="lazy"
                    className={`${tile.logoClassName} object-contain transition-transform duration-300 group-hover:scale-105`}
                  />
                </Link>
              ))}
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  )
}
