'use client'

import React from 'react'
import { Heart, ShoppingBag } from 'lucide-react'
import { type PhoneProduct } from '@/data/products'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'

interface UnitCardProps {
  product: PhoneProduct
  onInspect: (product: PhoneProduct) => void
  onOrder?: (product: PhoneProduct) => void
  onAddToCart?: (product: PhoneProduct) => void
  saved?: boolean
  onToggleSave?: (id: string) => void
}

function shortCompleteness(val: PhoneProduct['completeness']): string {
  if (val === 'Unit Only (Batangan)') return 'Unit Only'
  return val
}

export const UnitCard: React.FC<UnitCardProps> = ({
  product,
  onInspect,
  onOrder,
  onAddToCart,
  saved = false,
  onToggleSave,
}) => {
  const isSold = product.stockStatus === 'Terjual'
  const statusLabel =
    product.condition === 'Baru Segel' ? 'Baru Segel' : product.regionStatus

  const waUrl = buildWhatsAppUrl(
    `Halo ${STORE_NAME}, saya tertarik dengan unit ini:\n` +
      `Kode Unit: ${product.code}\n` +
      `Model: ${product.model} ${product.storage} (${product.color})\n` +
      `Status: ${statusLabel} | BH ${product.batteryHealth}%\n` +
      `Harga: ${formatRupiah(product.price)}`,
  )

  return (
    <article
      className={`group flex h-full min-w-0 flex-col ${isSold ? 'opacity-70' : ''}`}
    >
      {/* Borderless Gallery Photo Stage */}
      <div className="relative flex aspect-[4/4.2] w-full items-center justify-center overflow-hidden rounded-xl bg-[#F4ECE1]/70 px-6 py-6 transition-colors duration-300 group-hover:bg-[#F4ECE1]">
        <button
          type="button"
          onClick={() => onInspect(product)}
          aria-label={`Lihat detail ${product.model} ${product.storage}`}
          className="flex h-full w-full items-center justify-center"
        >
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={`${product.model} ${product.storage} ${product.color}`}
              loading="lazy"
              className="max-h-full w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="text-sm text-[#625448]">{product.model}</span>
          )}
        </button>

        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-label={saved ? `Hapus ${product.model} dari favorit` : `Simpan ${product.model}`}
            aria-pressed={saved}
            className={`absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFDF9]/85 transition-colors ${
              saved ? 'text-[#725534]' : 'text-[#625448] hover:text-[#2C221B]'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Minimal Typography Stack */}
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em]">
          <span className="font-medium text-[#725534]">{statusLabel}</span>
          {isSold && <span className="font-medium text-[#5A4C41]">Terjual</span>}
        </div>

        <button
          type="button"
          onClick={() => onInspect(product)}
          className="mt-1.5 block text-left"
        >
          <h3 className="truncate text-[15px] font-medium leading-snug text-[#2C221B] transition-colors group-hover:text-[#725534]">
            {product.model}
          </h3>
          <p className="mt-1 truncate text-xs font-light text-[#625448] tabular-nums">
            {product.storage} · {product.color} · BH {product.batteryHealth}% ·{' '}
            {shortCompleteness(product.completeness)}
          </p>
        </button>

        {/* Price + Quiet Action Line */}
        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <p className="text-[16px] font-semibold tracking-tight text-[#2C221B] tabular-nums">
              {formatRupiah(product.price)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="text-xs text-[#625448] line-through tabular-nums">
                {formatRupiah(product.originalPrice)}
              </p>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            {onAddToCart && !isSold ? (
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#2C221B] bg-transparent px-4 text-xs font-medium text-[#2C221B] transition-colors hover:bg-[#2C221B] hover:text-[#FAF7F2]"
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Keranjang</span>
              </button>
            ) : onOrder ? (
              <button
                type="button"
                onClick={() => onOrder(product)}
                className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-full border border-[#2C221B] bg-transparent px-4 text-xs font-medium text-[#2C221B] transition-colors hover:bg-[#2C221B] hover:text-[#FAF7F2]"
              >
                {isSold ? 'Tanya Serupa' : 'Pesan'}
              </button>
            ) : (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] flex-1 items-center justify-center rounded-full border border-[#2C221B] bg-transparent px-4 text-xs font-medium text-[#2C221B] transition-colors hover:bg-[#2C221B] hover:text-[#FAF7F2]"
              >
                {isSold ? 'Tanya Serupa' : 'Pesan'}
              </a>
            )}
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="inline-flex min-h-[42px] shrink-0 items-center px-1 text-xs font-medium text-[#5A4C41] transition-colors hover:text-[#2C221B]"
            >
              Detail
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
