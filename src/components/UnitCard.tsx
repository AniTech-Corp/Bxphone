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
    <article className={`group flex h-full min-w-0 flex-col ${isSold ? 'opacity-70' : ''}`}>
      {/* Borderless Gallery Photo Stage */}
      <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[#F4ECE1]/70 p-3.5 transition-colors duration-300 group-hover:bg-[#F4ECE1] sm:aspect-[4/4.2] sm:p-6">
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
            <span className="text-xs text-[#625448] sm:text-sm">{product.model}</span>
          )}
        </button>

        {onToggleSave && (
          <button
            type="button"
            onClick={() => onToggleSave(product.id)}
            aria-label={saved ? `Hapus ${product.model} dari favorit` : `Simpan ${product.model}`}
            aria-pressed={saved}
            className={`absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF9]/90 transition-colors sm:right-2.5 sm:top-2.5 sm:h-10 sm:w-10 ${
              saved ? 'text-[#725534]' : 'text-[#625448] hover:text-[#2C221B]'
            }`}
          >
            <Heart className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Minimal Typography Stack (Compact on Phones, Spacious on Desktop) */}
      <div className="flex flex-1 flex-col pt-3 sm:pt-4">
        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.12em] sm:text-[11px]">
          <span className="truncate font-medium text-[#725534]">{statusLabel}</span>
          {isSold && <span className="shrink-0 font-medium text-[#5A4C41]">Terjual</span>}
        </div>

        <button
          type="button"
          onClick={() => onInspect(product)}
          className="mt-1 block text-left sm:mt-1.5"
        >
          <h3 className="line-clamp-1 text-[13.5px] font-medium leading-snug text-[#2C221B] transition-colors group-hover:text-[#725534] sm:text-[15px]">
            {product.model}
          </h3>
          <p className="mt-0.5 truncate text-[11px] font-normal text-[#625448] tabular-nums sm:mt-1 sm:text-xs">
            {product.storage} · {product.color}
            <span className="hidden sm:inline">
              {' '}
              · BH {product.batteryHealth}% · {shortCompleteness(product.completeness)}
            </span>
          </p>
        </button>

        {/* Price + Action Line */}
        <div className="mt-auto pt-2.5 sm:pt-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <p className="text-[14.5px] font-semibold tracking-tight text-[#2C221B] tabular-nums sm:text-[16px]">
              {formatRupiah(product.price)}
            </p>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="hidden text-xs text-[#625448] line-through tabular-nums sm:inline">
                {formatRupiah(product.originalPrice)}
              </p>
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-3 sm:mt-3">
            {onAddToCart && !isSold ? (
              <button
                type="button"
                onClick={() => onAddToCart(product)}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#2C221B] bg-transparent px-3 text-[11.5px] font-medium text-[#2C221B] transition-colors hover:bg-[#2C221B] hover:text-[#FAF7F2] sm:min-h-[42px] sm:px-4 sm:text-xs"
              >
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Keranjang</span>
              </button>
            ) : onOrder ? (
              <button
                type="button"
                onClick={() => onOrder(product)}
                className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-full border border-[#2C221B] bg-transparent px-3 text-[11.5px] font-medium text-[#2C221B] transition-colors hover:bg-[#2C221B] hover:text-[#FAF7F2] sm:min-h-[42px] sm:px-4 sm:text-xs"
              >
                {isSold ? 'Tanya Serupa' : 'Pesan'}
              </button>
            ) : (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-full border border-[#2C221B] bg-transparent px-3 text-[11.5px] font-medium text-[#2C221B] transition-colors hover:bg-[#2C221B] hover:text-[#FAF7F2] sm:min-h-[42px] sm:px-4 sm:text-xs"
              >
                {isSold ? 'Tanya Serupa' : 'Pesan'}
              </a>
            )}
            <button
              type="button"
              onClick={() => onInspect(product)}
              className="hidden min-h-[42px] shrink-0 items-center px-1 text-xs font-medium text-[#5A4C41] transition-colors hover:text-[#2C221B] sm:inline-flex"
            >
              Detail
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
