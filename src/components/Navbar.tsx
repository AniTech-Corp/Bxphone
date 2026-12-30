'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Heart, Menu, Search, ShoppingCart, X } from 'lucide-react'
import { DEVICE_CATEGORIES } from '@/data/products'
import { useShop } from './ShopContext'

const PRIMARY_LINKS = [
  { href: '/jual-hp?mode=trade-in', label: 'Tukar Tambah' },
  { href: '/katalog', label: 'Beli Unit' },
  { href: '/servis', label: 'Servis' },
  { href: '/#lokasi-toko', label: 'Lokasi' },
  { href: '/#faq', label: 'FAQ' },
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

export const Navbar: React.FC = () => {
  const pathname = usePathname()
  const router = useRouter()
  const { cartCount, wishlist, setCartOpen, setWishlistOpen } = useShop()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileQuery, setMobileQuery] = useState('')
  const menuBtnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false)
        menuBtnRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onEsc)
    return () => document.removeEventListener('keydown', onEsc)
  }, [mobileOpen])

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = mobileQuery.trim()
    router.push(q ? `/katalog?q=${encodeURIComponent(q)}` : '/katalog')
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5D9CA] bg-[#FFFDF9]/95 text-[#2C221B] backdrop-blur-sm">
      <div className="mj-container flex h-16 items-center justify-between gap-4 lg:h-[76px]">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="flex min-h-[44px] shrink-0 items-center gap-2.5 text-[#2C221B]"
        >
          <BexPhoneLogo className="h-8 w-8 shrink-0 lg:h-9 lg:w-9" />
          <span className="text-[20px] font-semibold tracking-tight lg:text-[22px]">
            bex<span className="text-[#725534]">phone</span>
          </span>
        </Link>

        {/* Focused 5-Link Center Navigation (Generous Whitespace) */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-8 lg:flex xl:gap-10"
        >
          {PRIMARY_LINKS.map((item) => {
            const base = item.href.split('?')[0]
            const isActive =
              !item.href.includes('#') && !item.href.includes('?') && pathname === base
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`relative inline-flex min-h-[44px] items-center whitespace-nowrap text-sm transition-colors hover:text-[#725534] ${
                  isActive ? 'font-semibold text-[#725534]' : 'font-medium text-[#3D3128]'
                }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-2 h-0.5 rounded-full bg-[#745835]"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Right Controls: Clean Icon Pair + Single Primary Action */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setWishlistOpen(true)}
            aria-label={`Buka unit favorit (${wishlist.length})`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-[#3D3128] transition-colors hover:bg-[#F4ECE1]"
          >
            <Heart className="h-[19px] w-[19px]" aria-hidden="true" />
            {wishlist.length > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#2C221B] px-1 font-mono text-[10px] font-semibold text-[#FAF7F2] tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Buka keranjang belanja (${cartCount} item)`}
            className="relative inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-[#2C221B] transition-colors hover:bg-[#F4ECE1]"
          >
            <ShoppingCart className="h-[19px] w-[19px]" aria-hidden="true" />
            <span className="font-mono text-xs font-semibold tabular-nums">{cartCount}</span>
          </button>

          <Link
            href="/jual-hp"
            className="hidden min-h-[42px] items-center justify-center rounded-full bg-[#2C221B] px-5 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E26] sm:inline-flex"
          >
            Jual HP
          </Link>

          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-[#DFD3C3] bg-[#FAF7F2] px-3 text-sm font-medium text-[#2C221B] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{mobileOpen ? 'Tutup' : 'Menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-[#E5D9CA] bg-[#FFFDF9] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 shadow-xl lg:hidden">
          <form
            onSubmit={handleMobileSearch}
            role="search"
            className="mb-4 flex h-11 overflow-hidden rounded-full border border-[#C9B49A] bg-[#FAF7F2]"
          >
            <label htmlFor="mj-mobile-search" className="sr-only">
              Cari HP atau laptop
            </label>
            <input
              id="mj-mobile-search"
              type="search"
              value={mobileQuery}
              onChange={(e) => setMobileQuery(e.target.value)}
              placeholder="Cari iPhone, Samsung, MacBook..."
              className="min-w-0 flex-1 bg-transparent px-4 text-sm text-[#2C221B]"
            />
            <button
              type="submit"
              aria-label="Cari unit"
              className="flex h-full w-12 shrink-0 items-center justify-center bg-[#745835] text-white"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <nav aria-label="Menu mobile" className="divide-y divide-[#EFE6DA]">
            <Link
              href="/jual-hp"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[48px] items-center text-[15px] font-semibold text-[#725534]"
            >
              Jual HP
            </Link>
            {PRIMARY_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center text-[15px] font-medium text-[#2C221B]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/tentang"
              onClick={() => setMobileOpen(false)}
              className="flex min-h-[48px] items-center text-[15px] font-medium text-[#2C221B]"
            >
              Tentang &amp; Garansi
            </Link>
          </nav>

          <div className="mt-4 flex flex-wrap gap-2">
            {DEVICE_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/katalog?device=${encodeURIComponent(cat)}`}
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[38px] items-center rounded-full border border-[#DFD3C3] bg-[#FAF7F2] px-3.5 text-xs font-medium text-[#2C221B]"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
