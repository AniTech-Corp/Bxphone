'use client'

import React from 'react'
import { Check, Heart } from 'lucide-react'
import { type PhoneProduct } from '@/data/products'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'

interface UnitCardProps {
  product: PhoneProduct
  onInspect: (product: PhoneProduct) => void
  onOrder?: (product: PhoneProduct) => void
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
  saved = false,
  onToggleSave,
}) => {
  const isSold = product.stockStatus === 'Terjual'
  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0

  const waUrl = buildWhatsAppUrl(
    `Halo ${STORE_NAME}, saya tertarik dengan unit ini:\n` +
      `• Kode Unit: ${product.code}\n` +
      `• Model: ${product.model} ${product.storage} (${product.color})\n` +
      `• Status: ${product.condition === 'Baru Segel' ? 'Baru Segel (BNIB)' : product.regionStatus} · BH ${product.batteryHealth}%\n` +
      `• Harga: ${formatRupiah(product.price)}\n\n` +
      `Apakah unit ini masih ready? Boleh tanya/nego atau jadwal COD?`,
  )

  return (
    <article
      className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#EAE0D5] bg-white transition-all duration-200 hover:border-[#C9B49A] hover:shadow-[0_10px_28px_-14px_rgba(44,34,27,0.16)] ${
        isSold ? 'opacity-75' : ''
      }`}
    >
      {/* Framed Studio Photo Stage */}
      <div className="p-2.5 pb-0">
        <div className="relative flex h-52 w-full items-center justify-center overflow-hidden rounded-xl bg-[#FAF7F2] px-5 py-4 sm:h-56">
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
                className="max-h-44 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04] sm:max-h-48"
              />
            ) : (
              <span className="text-sm text-[#8B7B6D]">{product.model}</span>
            )}
          </button>

          {/* Top-Left Unit Code */}
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md bg-white/90 px-2 py-0.5 text-[11px] font-medium text-[#625448] ring-1 ring-[#EAE0D5]/80 tabular-nums">
            {product.code}
          </span>

          {/* Top-Right Save / Favorite */}
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(product.id)}
              aria-label={saved ? `Hapus ${product.model} dari favorit` : `Simpan ${product.model}`}
              aria-pressed={saved}
              className={`absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 ring-1 ring-[#EAE0D5]/80 transition-colors ${
                saved ? 'text-[#8E6E46]' : 'text-[#8B7B6D] hover:text-[#2C221B]'
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Structured Retail Details */}
      <div className="flex flex-1 flex-col p-4 pt-3.5 sm:p-5 sm:pt-4">
        {/* Region + Status / Discount Eyebrow (Never Overlaps Phone Photo) */}
        <div className="flex min-h-[22px] items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-[#725534]">
              {product.condition === 'Baru Segel' ? 'Baru Segel' : product.regionStatus}
            </span>
            {product.condition === 'Baru Segel' && (
              <span className="rounded bg-[#3A2E26] px-1.5 py-0.5 text-[10px] font-medium text-[#FAF7F2]">
                BNIB
              </span>
            )}
          </div>
          {isSold ? (
            <span className="rounded-md bg-[#3A2E26] px-2 py-0.5 text-[11px] font-medium text-[#FAF7F2]">
              Terjual
            </span>
          ) : discountPct > 0 ? (
            <span className="rounded-md bg-[#F4ECE1] px-2 py-0.5 text-[11px] font-semibold text-[#725534] tabular-nums">
              Hemat {discountPct}%
            </span>
          ) : (
            <span className="text-[11px] text-[#8B7B6D]">{product.conditionScore}</span>
          )}
        </div>

        {/* Model Title + Storage/Color Variant (Zero Orphan Wrapping) */}
        <button
          type="button"
          onClick={() => onInspect(product)}
          className="mt-1.5 block text-left"
        >
          <h3 className="truncate text-[16px] font-semibold leading-snug text-[#2C221B] transition-colors group-hover:text-[#8E6E46]">
            {product.model}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-[#625448]">
            <span className="font-medium text-[#2C221B] tabular-nums">{product.storage}</span>
            <span className="text-[#C9B49A]" aria-hidden="true">
              ·
            </span>
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-black/15"
              style={{ backgroundColor: product.colorHex }}
              aria-hidden="true"
            />
            <span className="truncate">{product.color}</span>
          </p>
        </button>

        {/* Balanced 2-Cell Spec Strip (Clean, Scannable, Zero Divider Collision) */}
        <div className="mt-3.5 grid grid-cols-2 divide-x divide-[#EAE0D5] rounded-xl border border-[#EFE6DA] bg-[#FAF7F2] py-2.5">
          <div className="px-3">
            <span className="block text-[11px] text-[#8B7B6D]">
              {product.deviceType === 'Laptop & MacBook' ? 'Baterai' : 'Battery Health'}
            </span>
            <span className="mt-0.5 block text-sm font-semibold text-[#2C221B] tabular-nums">
              {product.batteryHealth}%
            </span>
          </div>
          <div className="px-3">
            <span className="block text-[11px] text-[#8B7B6D]">Kelengkapan</span>
            <span className="mt-0.5 block truncate text-sm font-semibold text-[#2C221B]">
              {shortCompleteness(product.completeness)}
            </span>
          </div>
        </div>

        {/* Single-Line Verified QC Check */}
        <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#725534]">
          <Check className="h-3.5 w-3.5 shrink-0 text-[#8E6E46]" strokeWidth={2.4} aria-hidden="true" />
          <span className="truncate">
            {product.condition === 'Baru Segel'
              ? 'Segel BNIB · Garansi Resmi'
              : product.deviceType === 'Laptop & MacBook'
                ? product.threeUToolsStatus
                : product.brand === 'Apple' && product.deviceType !== 'Watch & Audio'
                  ? 'Lolos 3uTools Hijau'
                  : product.brand === 'Samsung'
                    ? 'Samsung Members OK'
                    : 'Lolos QC Fisik & Hardware'}
          </span>
        </div>

        {/* Price + Refined Action Buttons (Uniform Height Across Row) */}
        <div className="mt-auto pt-4">
          <div className="border-t border-[#EFE6DA] pt-3.5">
            <div className="flex min-h-[44px] flex-col justify-end">
              {product.originalPrice && product.originalPrice > product.price && (
                <p className="text-xs leading-none text-[#8B7B6D] line-through tabular-nums">
                  {formatRupiah(product.originalPrice)}
                </p>
              )}
              <p className="mt-1 text-[19px] font-bold leading-tight tracking-tight text-[#2C221B] tabular-nums">
                {formatRupiah(product.price)}
              </p>
            </div>

            <div className="mt-3.5 grid grid-cols-[1fr_auto] gap-2">
              {onOrder ? (
                <button
                  type="button"
                  onClick={() => onOrder(product)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#8E6E46] px-4 text-sm font-medium text-white transition-colors hover:bg-[#745835]"
                >
                  {isSold ? 'Tanya Serupa' : 'Tanya / Beli'}
                </button>
              ) : (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#8E6E46] px-4 text-sm font-medium text-white transition-colors hover:bg-[#745835]"
                >
                  {isSold ? 'Tanya Serupa' : 'Tanya / Beli'}
                </a>
              )}
              <button
                type="button"
                onClick={() => onInspect(product)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#DFD3C3] bg-[#FFFDF9] px-4 text-sm font-medium text-[#2C221B] transition-colors hover:border-[#8E6E46] hover:text-[#725534]"
              >
                Detail
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
