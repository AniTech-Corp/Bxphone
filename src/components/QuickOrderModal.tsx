'use client'

import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Minus,
  PhoneCall,
  Plus,
  X,
} from 'lucide-react'
import { type PhoneProduct } from '@/data/products'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'
import {
  evaluateOrderEscalation,
  normalizeIndonesianPhone,
  sendLeadToJarvis,
} from '@/lib/jarvis-client'

interface QuickOrderModalProps {
  unit: PhoneProduct | null
  onClose: () => void
}

export const QuickOrderModal: React.FC<QuickOrderModalProps> = ({ unit, onClose }) => {
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [isUrgent, setIsUrgent] = useState(false)
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null)
  const [submittedEscalated, setSubmittedEscalated] = useState(false)

  useEffect(() => {
    if (!unit) return
    setQuantity(1)
    setIsUrgent(false)
    setNotes('')
    setErrorMsg('')
    setSubmitting(false)
    setSubmittedWaUrl(null)
    setSubmittedEscalated(false)
  }, [unit])

  useEffect(() => {
    if (!unit) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [unit, submitting, onClose])

  const unitPrice = unit?.price ?? 0
  const totalAmount = unitPrice * quantity
  const escalation = evaluateOrderEscalation({ totalAmount, quantity, isUrgent })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!unit || submitting) return

    const cleanName = customerName.trim()
    const cleanPhone = normalizeIndonesianPhone(customerPhone)

    if (cleanName.length < 2) {
      setErrorMsg('Isi nama lengkap minimal 2 huruf agar tim kami bisa menyapa kamu.')
      return
    }
    if (cleanPhone.length < 10) {
      setErrorMsg('Masukkan nomor WhatsApp aktif yang valid (contoh: 0812xxxxxxxx).')
      return
    }

    setErrorMsg('')
    setSubmitting(true)

    const itemTitle = `${unit.model} ${unit.storage} (${unit.color})`
    const waMessage =
      `Halo ${STORE_NAME}, saya mau pesan unit ini:\n` +
      `• Nama: ${cleanName}\n` +
      `• No WA: ${cleanPhone}\n` +
      `• Kode Unit: ${unit.code}\n` +
      `• Model: ${itemTitle}\n` +
      `• Status: ${unit.regionStatus} · BH ${unit.batteryHealth}%\n` +
      `• Jumlah: ${quantity} unit\n` +
      `• Estimasi Total: ${formatRupiah(totalAmount)}\n` +
      `• Prioritas: ${escalation.escalated ? 'URGENT / PESANAN BESAR' : 'Reguler'}\n` +
      `• Catatan: ${notes.trim() || 'Minta info ketersediaan & jadwal COD'}\n\n` +
      `Mohon konfirmasi ketersediaan unit ya.`
    const waUrl = buildWhatsAppUrl(waMessage)

    const result = await sendLeadToJarvis({
      leadType: 'beli_unit',
      customerName: cleanName,
      customerPhone: cleanPhone,
      itemTitle,
      itemCode: unit.code,
      quantity,
      unitPrice,
      totalAmount,
      isUrgent,
      notes: notes.trim() || `${unit.regionStatus}, BH ${unit.batteryHealth}%`,
    })

    setSubmitting(false)
    setSubmittedWaUrl(waUrl)
    setSubmittedEscalated(result.escalated || escalation.escalated)
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <AnimatePresence>
      {unit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-order-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
          onClick={() => {
            if (!submitting) onClose()
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-[#EAE0D5] bg-[#FFFDF9] shadow-xl sm:rounded-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EFE8DE] bg-[#FFFDF9] px-5 py-4">
              <div className="min-w-0 pr-3">
                <p className="text-xs font-semibold text-[#725534] tabular-nums">
                  Form Order Cepat · {unit.code}
                </p>
                <h2
                  id="quick-order-title"
                  className="mt-0.5 truncate text-lg font-semibold text-[#2C221B]"
                >
                  {unit.model} {unit.storage}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                aria-label="Tutup form order"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAE0D5] text-[#625448] transition-colors hover:bg-[#F3ECE2] hover:text-[#2C221B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EAE0D5] bg-[#FAF7F2] px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#2C221B]">
                    {unit.model} {unit.storage} ({unit.color})
                  </p>
                  <p className="mt-0.5 text-xs text-[#625448]">
                    {unit.regionStatus} · BH {unit.batteryHealth}% · {unit.completeness}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold text-[#2C221B] tabular-nums">
                  {formatRupiah(unit.price)}
                </p>
              </div>

              {submittedWaUrl ? (
                <div className="mt-5 space-y-4">
                  <div className="rounded-xl border border-[#DFD3C3] bg-[#F4ECE1] p-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#725534]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-[#2C221B]">
                          Pesanan sudah diteruskan ke tim {STORE_NAME}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#625448]">
                          {submittedEscalated
                            ? 'Pesanan prioritas kamu langsung memicu notifikasi darurat ke owner agar segera direspons.'
                            : 'Tim kami sudah menerima notifikasi pesanan kamu. Lanjutkan chat di WhatsApp untuk konfirmasi stok dan jadwal COD.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <a
                      href={submittedWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#745835] px-5 text-sm font-medium text-white transition-colors hover:bg-[#5E4629]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Buka WhatsApp Sekarang</span>
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#DFD3C3] bg-white px-5 text-sm font-medium text-[#2C221B] transition-colors hover:bg-[#FAF7F2]"
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-3.5 py-3 text-xs font-medium text-[#991B1B]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="qo-name"
                      className="block text-sm font-medium text-[#2C221B]"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="qo-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Contoh: Dimas Saputra"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#745835] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="qo-phone"
                      className="block text-sm font-medium text-[#2C221B]"
                    >
                      Nomor WhatsApp Aktif
                    </label>
                    <input
                      id="qo-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#625448]/70 tabular-nums focus:border-[#745835] focus:outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="qo-qty"
                        className="block text-sm font-medium text-[#2C221B]"
                      >
                        Jumlah Unit
                      </label>
                      <div className="mt-1.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          aria-label="Kurangi jumlah unit"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#C9B49A] bg-white text-[#2C221B] transition-colors hover:bg-[#F4ECE1]"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <input
                          id="qo-qty"
                          type="number"
                          min={1}
                          max={50}
                          value={quantity}
                          onChange={(e) => {
                            const next = Number(e.target.value)
                            setQuantity(Number.isFinite(next) && next >= 1 ? Math.min(50, Math.round(next)) : 1)
                          }}
                          className="h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-center text-sm font-semibold text-[#2C221B] tabular-nums focus:border-[#745835] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.min(50, q + 1))}
                          aria-label="Tambah jumlah unit"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#C9B49A] bg-white text-[#2C221B] transition-colors hover:bg-[#F4ECE1]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col justify-end rounded-xl border border-[#EAE0D5] bg-[#FAF7F2] px-3.5 py-2.5">
                      <span className="text-xs text-[#625448]">Estimasi Total</span>
                      <span className="mt-0.5 text-lg font-bold text-[#2C221B] tabular-nums">
                        {formatRupiah(totalAmount)}
                      </span>
                    </div>
                  </div>

                  <label
                    htmlFor="qo-urgent"
                    className={`flex min-h-[48px] items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                      isUrgent
                        ? 'border-[#3A2E26] bg-[#F4ECE1]'
                        : 'border-[#DFD3C3] bg-white hover:border-[#8E6E46]'
                    }`}
                  >
                    <input
                      id="qo-urgent"
                      type="checkbox"
                      checked={isUrgent}
                      onChange={(e) => setIsUrgent(e.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-[#3A2E26]"
                    />
                    <span className="text-xs leading-relaxed text-[#2C221B]">
                      <strong className="block text-sm font-semibold">
                        Butuh cepat / COD hari ini (Urgent)
                      </strong>
                      Centang jika butuh respon segera, pembelian kantor/borongan, atau jadwal mendesak.
                    </span>
                  </label>

                  {escalation.escalated && (
                    <div className="flex items-start gap-2.5 rounded-xl bg-[#3A2E26] px-4 py-3 text-xs text-[#FAF7F2]">
                      <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#DFC59C]" aria-hidden="true" />
                      <div>
                        <p className="font-semibold text-[#FAF7F2]">
                          Jalur Prioritas Aktif: Tim owner langsung menerima panggilan darurat
                        </p>
                        <p className="mt-0.5 text-[#E7D8C5]">
                          {escalation.reasons.join(' · ')}
                        </p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="qo-notes"
                      className="block text-sm font-medium text-[#2C221B]"
                    >
                      Catatan / Lokasi COD (Opsional)
                    </label>
                    <input
                      id="qo-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: COD Bekasi Selatan jam 16.00 atau kirim gosend"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#745835] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#745835] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#5E4629] disabled:opacity-65"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Mengirim Notifikasi ke Tim...</span>
                      </>
                    ) : (
                      <>
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Kirim Pesanan &amp; Lanjut ke WhatsApp</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
