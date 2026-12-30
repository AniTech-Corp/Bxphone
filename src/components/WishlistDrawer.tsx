'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { Heart, ShoppingCart, Trash2, X } from 'lucide-react'
import { PHONE_PRODUCTS } from '@/data/products'
import { formatRupiah } from '@/config/store'
import { useShop } from './ShopContext'

export const WishlistDrawer: React.FC = () => {
  const { wishlist, isWishlistOpen, setWishlistOpen, toggleWishlist, addToCart, setCartOpen } =
    useShop()

  useEffect(() => {
    if (!isWishlistOpen) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWishlistOpen(false)
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [isWishlistOpen, setWishlistOpen])

  if (!isWishlistOpen) return null

  const savedUnits = PHONE_PRODUCTS.filter((p) => wishlist.includes(p.id))

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
      onClick={() => setWishlistOpen(false)}
      className="fixed inset-0 z-50 flex justify-end bg-[#211914]/55"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[100dvh] w-full flex-col border-l border-[#DFD3C3] bg-[#FFFDF9] text-[#2C221B] shadow-2xl sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-[#EAE0D5] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-[#725534]" aria-hidden="true" />
            <h2 id="wishlist-drawer-title" className="text-base font-semibold">
              Unit Favorit ({savedUnits.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Tutup daftar favorit"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C9B49A] text-[#5A4C41] hover:bg-[#FAF7F2]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-5">
          {savedUnits.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4ECE1] text-[#725534]">
                <Heart className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#2C221B]">
                Belum ada unit yang disimpan
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#625448]">
                Tekan icon hati pada produk mana pun untuk menyimpannya di daftar favorit ini.
              </p>
              <Link
                href="/katalog"
                onClick={() => setWishlistOpen(false)}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#745835] px-5 text-sm font-semibold text-white hover:bg-[#5E4629]"
              >
                Jelajahi Katalog
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {savedUnits.map((unit) => (
                <li
                  key={unit.id}
                  className="flex gap-3 rounded-xl border border-[#EAE0D5] bg-[#FAF7F2] p-3.5"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAE0D5] bg-white p-1.5">
                    {unit.imageUrl ? (
                      <img
                        src={unit.imageUrl}
                        alt={unit.model}
                        width={56}
                        height={56}
                        className="h-full w-full object-contain mix-blend-multiply"
                      />
                    ) : (
                      <span className="font-mono text-[10px] text-[#625448]">{unit.code}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#2C221B]">{unit.model}</p>
                    <p className="text-xs text-[#625448]">
                      {unit.storage} · {unit.color}
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-[#2C221B] tabular-nums">
                      {formatRupiah(unit.price)}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(unit)
                          setWishlistOpen(false)
                          setCartOpen(true)
                        }}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#745835] px-3 text-xs font-semibold text-white hover:bg-[#5E4629]"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Masukkan Keranjang</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(unit.id)}
                        aria-label={`Hapus ${unit.model} dari favorit`}
                        className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] text-[#8A2424]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
