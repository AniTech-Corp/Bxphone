'use client'

import React from 'react'
import { Camera } from 'lucide-react'
import { type PhoneProduct } from '@/data/products'

interface PhoneVisualProps {
  product: PhoneProduct
  compact?: boolean
}

export const PhoneVisual: React.FC<PhoneVisualProps> = ({ product, compact = false }) => {
  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-white ${
        compact ? 'h-48 p-4' : 'h-60 p-6 sm:h-72'
      }`}
    >
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={`${product.model} ${product.storage} ${product.color}`}
          className="max-h-full w-auto object-contain"
        />
      ) : (
        <div className="flex flex-col items-center justify-center px-6 text-center">
          <Camera className="h-8 w-8 text-[#8B7B6D]/70" strokeWidth={1.5} aria-hidden="true" />
          <p className="mt-2.5 text-sm font-medium text-[#625448]">
            Foto unit {product.model} segera hadir
          </p>
          <p className="mt-0.5 text-xs font-light text-[#8B7B6D]">
            {product.storage} · {product.color}
          </p>
        </div>
      )}

      {/* Top Left Code */}
      <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
        <span className="rounded-full bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#2C221B] shadow-xs tabular-nums">
          {product.code}
        </span>
      </div>

      {/* Top Right Stock */}
      <div className="absolute right-3.5 top-3.5">
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            product.stockStatus === 'Ready'
              ? 'bg-[#8E6E46] text-white'
              : 'bg-[#2C221B]/80 text-white'
          }`}
        >
          {product.stockStatus}
        </span>
      </div>

      {/* Bottom Right Color */}
      <div className="absolute bottom-3 right-3.5 flex items-center gap-1.5 rounded-full bg-[#FAF7F2]/95 px-3 py-1 text-xs text-[#2C221B] shadow-xs">
        <span
          className="h-2.5 w-2.5 rounded-full border border-black/15"
          style={{ backgroundColor: product.colorHex }}
          aria-hidden="true"
        />
        <span>{product.color}</span>
      </div>
    </div>
  )
}
