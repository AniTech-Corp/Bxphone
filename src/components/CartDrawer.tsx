'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'
import {
  evaluateOrderEscalation,
  normalizeIndonesianPhone,
  sendLeadToJarvis,
} from '@/lib/jarvis-client'
import { useShop } from './ShopContext'

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useShop()

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [isUrgent, setIsUrgent] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [doneWaUrl, setDoneWaUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!isCartOpen) {
      setErrorMsg('')
      setDoneWaUrl(null)
      return
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) setCartOpen(false)
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [isCartOpen, submitting, setCartOpen])

  if (!isCartOpen) return null

  const escalation = evaluateOrderEscalation({
    totalAmount: cartSubtotal,
    quantity: cartCount,
    isUrgent,
  })

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (cart.length === 0 || submitting) return

    const cleanName = customerName.trim()
    const cleanPhone = normalizeIndonesianPhone(customerPhone)
    if (cleanName.length < 2) {
      setErrorMsg('Isi nama lengkap minimal 2 huruf.')
      return
    }
    if (cleanPhone.length < 10) {
      setErrorMsg('Masukkan nomor WhatsApp aktif yang valid.')
      return
    }

    setErrorMsg('')
    setSubmitting(true)

    const itemizedLines = cart.map(
      (item) =>
        `- ${item.quantity}x ${item.product.model} ${item.product.storage} (${item.product.code}): ${formatRupiah(item.product.price * item.quantity)}`,
    )
    const itemSummary =
      cart.length === 1
        ? `${cart[0].product.model} ${cart[0].product.storage}`
        : `${cart.length} model (${cartCount} unit)`
    const itemCode = cart.map((item) => item.product.code).join(', ').slice(0, 40)

    const waMessage =
      `Halo ${STORE_NAME}, saya mau checkout keranjang belanja:\n` +
      `Nama: ${cleanName}\n` +
      `No WA: ${cleanPhone}\n\n` +
      `Daftar Unit:\n${itemizedLines.join('\n')}\n\n` +
      `Total Estimasi: ${formatRupiah(cartSubtotal)}\n` +
      `Prioritas: ${escalation.escalated ? 'URGENT / PESANAN BESAR' : 'Reguler'}\n` +
      `Catatan / Lokasi COD: ${notes.trim() || 'Minta konfirmasi stok & jadwal COD'}`
    const waUrl = buildWhatsAppUrl(waMessage)

    await sendLeadToJarvis({
      leadType: 'beli_unit',
      customerName: cleanName,
      customerPhone: cleanPhone,
      itemTitle: itemSummary,
      itemCode,
      quantity: cartCount,
      unitPrice: cartCount > 0 ? Math.round(cartSubtotal / cartCount) : cartSubtotal,
      totalAmount: cartSubtotal,
      isUrgent,
      notes: notes.trim() || itemizedLines.join(' | ').slice(0, 380),
    })

    setSubmitting(false)
    setDoneWaUrl(waUrl)
    clearCart()
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      onClick={() => {
        if (!submitting) setCartOpen(false)
      }}
      className="fixed inset-0 z-50 flex justify-end bg-[#211914]/55"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[100dvh] w-full flex-col border-l border-[#DFD3C3] bg-[#FFFDF9] text-[#2C221B] shadow-2xl sm:max-w-md"
      >
        <div className="flex items-center justify-between border-b border-[#EAE0D5] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#725534]" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="text-base font-semibold">
              Keranjang Belanja ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            disabled={submitting}
            aria-label="Tutup keranjang belanja"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C9B49A] text-[#5A4C41] hover:bg-[#FAF7F2]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 scroll-pb-28 overflow-y-auto p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-5">
          {doneWaUrl ? (
            <div className="space-y-4 rounded-xl border border-[#DFD3C3] bg-[#F4ECE1] p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#725534]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#2C221B]">
                    Checkout tercatat untuk tim {STORE_NAME}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5A4C41]">
                    Lanjutkan percakapan di WhatsApp untuk memastikan ketersediaan unit dan
                    penjadwalan COD atau pengiriman hari ini.
                  </p>
                </div>
              </div>
              <a
                href={doneWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#745835] px-4 text-sm font-semibold text-white hover:bg-[#5E4629]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Buka WhatsApp</span>
              </a>
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F4ECE1] text-[#725534]">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#2C221B]">
                Keranjang masih kosong
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#625448]">
                Pilih unit HP, MacBook, iPad, atau aksesoris dari katalog untuk memesan beberapa
                unit sekaligus.
              </p>
              <Link
                href="/katalog"
                onClick={() => setCartOpen(false)}
                className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#745835] px-5 text-sm font-semibold text-white hover:bg-[#5E4629]"
              >
                Lihat Katalog Ready
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              <ul className="divide-y divide-[#EFE6DA] rounded-xl border border-[#EAE0D5] bg-[#FAF7F2]">
                {cart.map((item) => (
                  <li key={item.product.id} className="flex gap-3 p-3.5">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#EAE0D5] bg-white p-1.5">
                      {item.product.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.model}
                          width={56}
                          height={56}
                          className="h-full w-full object-contain mix-blend-multiply"
                        />
                      ) : (
                        <span className="font-mono text-[10px] text-[#625448]">
                          {item.product.code}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#2C221B]">
                            {item.product.model}
                          </p>
                          <p className="text-xs text-[#625448]">
                            {item.product.storage} · {item.product.color}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={`Hapus ${item.product.model} dari keranjang`}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#8A2424] hover:bg-[#FDF2F2]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center gap-1 rounded-lg border border-[#C9B49A] bg-white p-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                            aria-label={`Kurangi jumlah ${item.product.model}`}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-[#F4ECE1]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[24px] text-center font-mono text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                            aria-label={`Tambah jumlah ${item.product.model}`}
                            className="flex h-7 w-7 items-center justify-center rounded hover:bg-[#F4ECE1]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <span className="font-mono text-sm font-semibold text-[#2C221B] tabular-nums">
                          {formatRupiah(item.product.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={handleCheckout} className="space-y-3.5 border-t border-[#EAE0D5] pt-4">
                <p className="text-sm font-semibold text-[#2C221B]">Data Pemesan</p>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] px-3 py-2.5 text-xs font-medium text-[#8A2424]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="cart-name" className="block text-xs font-medium text-[#2C221B]">
                    Nama Lengkap
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap kamu"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="cart-phone" className="block text-xs font-medium text-[#2C221B]">
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    id="cart-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="cart-notes" className="block text-xs font-medium text-[#2C221B]">
                    Catatan / Area COD (Opsional)
                  </label>
                  <input
                    id="cart-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Contoh: COD Bekasi Selatan sore ini"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  />
                </div>
                <label
                  htmlFor="cart-urgent"
                  className="flex min-h-[44px] items-center gap-2.5 rounded-lg border border-[#DFD3C3] bg-[#FAF7F2] px-3 text-xs font-medium text-[#2C221B]"
                >
                  <input
                    id="cart-urgent"
                    type="checkbox"
                    checked={isUrgent}
                    onChange={(e) => setIsUrgent(e.target.checked)}
                    className="h-4 w-4 accent-[#2C221B]"
                  />
                  <span>Butuh cepat / COD hari ini (Urgent)</span>
                </label>

                <div className="flex items-center justify-between border-t border-[#EAE0D5] pt-3">
                  <span className="text-xs text-[#625448]">Subtotal Estimasi</span>
                  <span className="font-mono text-lg font-bold text-[#2C221B] tabular-nums">
                    {formatRupiah(cartSubtotal)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#2C221B] px-5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#3A2E26] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Mengirim Pesanan...</span>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-4 w-4 text-[#E6C99E]" aria-hidden="true" />
                      <span>Checkout via WhatsApp</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
