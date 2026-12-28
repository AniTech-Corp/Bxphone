'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { type PhoneSeriesCategory } from '@/data/products'

interface NavbarProps {
  onSelectSeries?: (series: 'Semua' | PhoneSeriesCategory) => void
}

const NAV_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/jual-hp', label: 'Jual Gadget' },
  { href: '/#cara-kerja', label: 'Cara Kerja' },
  { href: '/#lokasi-toko', label: 'Lokasi Toko' },
  { href: '/tentang', label: 'Tentang Kami' },
  { href: '/#faq', label: 'Bantuan' },
]

export const BexPhoneLogo: React.FC<{ className?: string }> = ({ className = 'h-9 w-9' }) => (
  <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
    <circle cx="20" cy="20" r="20" fill="#8E6E46" />
    <rect x="13" y="8.5" width="14" height="23" rx="3.2" stroke="#FAF7F2" strokeWidth="2.1" />
    <line
      x1="17.5"
      y1="12.5"
      x2="22.5"
      y2="12.5"
      stroke="#EADBC8"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <circle cx="20" cy="27.5" r="1.3" fill="#FAF7F2" />
  </svg>
)

export const Navbar: React.FC<NavbarProps> = () => {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5D9CA]/90 bg-[#FFFDF9]/88 text-[#2C221B] backdrop-blur-md">
      <div className="mj-container flex h-16 items-center justify-between gap-4 lg:h-[76px]">
        <Link href="/" className="group flex min-h-[44px] shrink-0 items-center gap-2.5 text-[#2C221B]">
          <BexPhoneLogo className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-[1.04] lg:h-9 lg:w-9" />
          <span className="text-xl font-bold tracking-tight lg:text-[22px]">
            bex<span className="font-editorial text-[24px] font-semibold italic text-[#725534] lg:text-[26px]">phone</span>
          </span>
        </Link>

        {/* Desktop 6-Link Horizontal Navigation */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-6 lg:flex xl:gap-8"
        >
          {NAV_LINKS.map((item) => {
            const isActive = !item.href.includes('#') && pathname === item.href
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap text-sm transition-colors hover:text-[#725534] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534] ${
                  isActive ? 'font-semibold text-[#725534]' : 'font-medium text-[#3D3128]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    className="absolute inset-x-0 bottom-2 h-0.5 rounded-full bg-[#8E6E46]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden shrink-0 lg:block">
          <Link
            href="/jual-hp"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#2C221B] px-5 text-sm font-semibold text-[#FAF7F2] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_6px_16px_-6px_rgba(44,34,27,0.4)] transition-all hover:-translate-y-0.5 hover:bg-[#3A2E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
          >
            <span>Mulai Jual</span>
            <ArrowUpRight className="h-4 w-4 text-[#E6C99E]" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile / Tablet Actions */}
        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <Link
            href="/jual-hp"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2C221B] px-4 text-xs font-semibold text-[#FAF7F2] hover:bg-[#3A2E26] sm:text-sm"
          >
            Mulai Jual
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] px-3.5 text-sm font-medium text-[#2C221B] hover:bg-[#FAF7F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534]"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{mobileOpen ? 'Tutup' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#EAE0D5] bg-[#FFFDF9] px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <nav aria-label="Menu mobile" className="mj-container flex flex-col gap-1 px-0">
            {NAV_LINKS.map((item) => {
              const isActive = !item.href.includes('#') && pathname === item.href
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-3 text-base hover:bg-[#FAF7F2] ${
                    isActive ? 'font-semibold text-[#725534]' : 'font-normal text-[#2C221B]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
            <hr className="my-2 border-[#EFE6DA]" />
            <div className="grid grid-cols-2 gap-2 px-1">
              <Link
                href="/katalog"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#DFD3C3] bg-[#FAF7F2] text-sm font-medium text-[#2C221B]"
              >
                Katalog Beli
              </Link>
              <Link
                href="/servis"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#DFD3C3] bg-[#FAF7F2] text-sm font-medium text-[#2C221B]"
              >
                Servis HP
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
