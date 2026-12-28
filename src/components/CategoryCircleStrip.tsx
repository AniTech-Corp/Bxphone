'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { RevealBlock, SpotlightSurface } from './MotionPrimitives'

interface SellCategoryItem {
  id: string
  label: string
  sublabel: string
  href: string
  image: string
}

const SELL_CATEGORIES: SellCategoryItem[] = [
  {
    id: 'smartphone',
    label: 'Smartphone',
    sublabel: 'iPhone, Samsung, Xiaomi & lainnya',
    href: '/jual-hp?device=Smartphone+%2F+HP',
    image: '/images/units/iphone-15-pro.jpg',
  },
  {
    id: 'tablet',
    label: 'Tablet',
    sublabel: 'iPad Pro, Air & Galaxy Tab',
    href: '/jual-hp?device=iPad+%2F+Tablet',
    image: '/images/units/ipad-pro.jpg',
  },
  {
    id: 'laptop',
    label: 'Laptop',
    sublabel: 'MacBook, Lenovo, ASUS, HP & Dell',
    href: '/jual-hp?device=MacBook+%2F+Laptop',
    image: '/images/units/macbook-pro-m3.jpg',
  },
  {
    id: 'smartwatch',
    label: 'Smartwatch',
    sublabel: 'Apple Watch, Galaxy Watch & Garmin',
    href: '/jual-hp?device=Smartwatch+%2F+AirPods&model=Smartwatch',
    image: '/images/units/apple-watch-ultra.jpg',
  },
  {
    id: 'audio',
    label: 'Earbuds & Headphone',
    sublabel: 'AirPods, Sony WH/WF & Buds',
    href: '/jual-hp?device=Smartwatch+%2F+AirPods&model=Earbuds+%2F+Headphone',
    image: '/images/units/airpods-pro.jpg',
  },
  {
    id: 'gaming-console',
    label: 'Gaming Console',
    sublabel: 'PlayStation, Nintendo Switch & Handheld',
    href: '/jual-hp?model=Gaming+Console+%28PS5+%2F+Switch%29',
    image: '/images/units/gaming-console.jpg',
  },
  {
    id: 'camera',
    label: 'Kamera',
    sublabel: 'Mirrorless, DSLR, Lensa & Action Cam',
    href: '/jual-hp?model=Kamera+Mirrorless+%2F+DSLR',
    image: '/images/units/camera-mirrorless.jpg',
  },
  {
    id: 'other-electronics',
    label: 'Elektronik Lainnya',
    sublabel: 'Monitor, Keyboard, Drone & Aksesoris',
    href: '/jual-hp?model=Perangkat+Elektronik+Lainnya',
    image: '/images/units/other-electronics.jpg',
  },
]

export const CategoryCircleStrip: React.FC = () => {
  return (
    <section
      id="kategori-gadget"
      aria-labelledby="kategori-gadget-heading"
      className="scroll-mt-20 border-t border-[#E5D9CA] bg-[#FFFDF9] py-14 md:py-20"
    >
      <div className="mj-container">
        <RevealBlock className="mb-10 text-center md:mb-12">
          <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
            Kategori Gadget
          </p>
          <h2
            id="kategori-gadget-heading"
            className="font-editorial mt-2 text-3xl font-semibold leading-[1.06] text-[#2C221B] sm:text-4xl lg:text-[46px]"
          >
            Perangkat yang Dapat Kamu Jual
          </h2>
          <p className="mj-subtitle mx-auto mt-2.5 max-w-2xl text-sm sm:text-base">
            Pilih kategori perangkat untuk langsung mengecek kisaran harga jualnya.
          </p>
        </RevealBlock>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
          {SELL_CATEGORIES.map((item, idx) => (
            <RevealBlock key={item.id} delay={(idx % 4) * 0.05}>
              <Link
                href={item.href}
                className="group block h-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
              >
                <SpotlightSurface
                  variant="light"
                  className="flex h-full flex-col rounded-3xl border border-[#DFD3C3] bg-white p-3.5 shadow-[0_8px_24px_-18px_rgba(44,34,27,0.14)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#8E6E46] sm:p-4"
                >
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl bg-[#FAF7F2] p-4">
                    <img
                      src={item.image}
                      alt={item.label}
                      width={160}
                      height={160}
                      loading="lazy"
                      className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#725534] opacity-0 ring-1 ring-[#DFD3C3] transition-opacity duration-200 group-hover:opacity-100"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="px-1 pb-1 pt-3.5 text-center">
                    <h3 className="text-sm font-semibold text-[#2C221B] transition-colors group-hover:text-[#725534] sm:text-base">
                      {item.label}
                    </h3>
                    <p className="mt-1 text-xs font-light leading-snug text-[#5E5044]">
                      {item.sublabel}
                    </p>
                  </div>
                </SpotlightSurface>
              </Link>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  )
}
