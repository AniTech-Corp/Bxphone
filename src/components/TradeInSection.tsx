'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowLeftRight, Banknote, MessageCircle } from 'lucide-react'
import { PHONE_PRODUCTS } from '@/data/products'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'
import { sendLeadToJarvis } from '@/lib/jarvis-client'

const GRADING_GUIDE = [
  {
    grade: 'Grade A · Like New',
    desc: 'Body 98–99% mulus tanpa dent, layar bersih bebas shadow, semua sensor normal, BH ≥ 88%.',
  },
  {
    grade: 'Grade B · Mulus Pemakaian',
    desc: 'Ada bekas case tipis atau baret halus wajar, fungsi kamera/Face ID/layar normal 100%.',
  },
  {
    grade: 'Grade C · Ada Minus / Matot',
    desc: 'Layar retak, baterai servis, Face ID off, atau unit mati total — tetap bisa kami taksir.',
  },
]

export const TradeInSection: React.FC = () => {
  const searchParams = useSearchParams()
  const readyUnits = PHONE_PRODUCTS.filter((u) => u.stockStatus === 'Ready')
  const [intent, setIntent] = useState<'Jual Cepat (Cash/Transfer)' | 'Tukar Tambah Unit'>(
    'Jual Cepat (Cash/Transfer)',
  )
  const [targetUnitId, setTargetUnitId] = useState(readyUnits[0]?.id ?? '')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [deviceKind, setDeviceKind] = useState('Smartphone / HP')
  const [model, setModel] = useState('')
  const [storage, setStorage] = useState('256 GB')
  const [region, setRegion] = useState('Ex-iBox')
  const [grade, setGrade] = useState(GRADING_GUIDE[1].grade)
  const [bh, setBh] = useState('')
  const [minus, setMinus] = useState('')
  const [expectedPrice, setExpectedPrice] = useState('')
  const [isUrgent, setIsUrgent] = useState(false)

  useEffect(() => {
    const qMode = searchParams.get('mode')
    const qDevice = searchParams.get('device')
    const qModel = searchParams.get('model')
    const qBrand = searchParams.get('brand')
    if (qMode === 'trade-in') {
      setIntent('Tukar Tambah Unit')
    } else if (qMode === 'cash-out') {
      setIntent('Jual Cepat (Cash/Transfer)')
    }
    if (
      qDevice &&
      ['Smartphone / HP', 'MacBook / Laptop', 'iPad / Tablet', 'Smartwatch / AirPods'].includes(
        qDevice,
      )
    ) {
      setDeviceKind(qDevice)
      if (qDevice === 'MacBook / Laptop') setStorage('16 GB / 512 GB SSD')
    }
    if (qModel) {
      setModel(qModel)
    } else if (qBrand) {
      setModel(qBrand)
    }
    if (qBrand === 'Samsung') setRegion('Resmi SEIN')
    else if (qBrand && qBrand !== 'Apple') setRegion('Resmi ID')
  }, [searchParams])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const targetUnit = readyUnits.find((u) => u.id === targetUnitId)
    const targetLine =
      intent === 'Tukar Tambah Unit' && targetUnit
        ? `• Target Tukar Tambah: ${targetUnit.code} (${targetUnit.model} ${targetUnit.storage}, ${formatRupiah(targetUnit.price)})\n`
        : ''
    const msg =
      `Halo ${STORE_NAME}, saya ingin ${intent}:\n` +
      `• Nama: ${customerName.trim() || '-'}\n` +
      `• No WA: ${customerPhone.trim() || '-'}\n` +
      targetLine +
      `• Jenis Perangkat: ${deviceKind}\n` +
      `• Model / Tipe: ${model.trim()}\n` +
      `• RAM / Storage: ${storage}\n` +
      `• Status: ${region}\n` +
      `• Perkiraan Kondisi: ${grade}\n` +
      `• Battery Health / CC: ${bh.trim() ? `${bh.trim()}%` : '-'}\n` +
      `• Catatan Minus: ${minus.trim() || 'Mulus, tidak ada minus'}\n` +
      `• Harga Harapan: ${expectedPrice.trim() || 'Minta taksiran terbaik'}\n` +
      `• Status Urgent: ${isUrgent ? 'YA (Butuh cair/COD hari ini)' : 'Reguler'}\n\n` +
      `Boleh bantu estimasi harga & jadwal COD Jabodetabek?`
    const parsedExpected = Number(expectedPrice.replace(/[^0-9]/g, '')) || 0
    const estimatedVal =
      intent === 'Tukar Tambah Unit' && targetUnit ? targetUnit.price : parsedExpected
    void sendLeadToJarvis({
      leadType: 'jual_tukar_tambah',
      customerName: customerName.trim() || 'Penjual Unit',
      customerPhone: customerPhone.trim(),
      itemTitle: `${intent}: ${model.trim()} ${storage} (${region})`,
      itemCode: targetUnit && intent === 'Tukar Tambah Unit' ? targetUnit.code : 'TRADE-IN',
      quantity: 1,
      unitPrice: estimatedVal,
      totalAmount: estimatedVal,
      isUrgent,
      notes: `Kondisi: ${grade} | BH: ${bh.trim() || '-'}% | Minus: ${minus.trim() || 'Tidak ada'} | Harapan: ${expectedPrice.trim() || '-'}`,
    })
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="jual-hp" className="mj-container py-8 sm:py-12">
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#EAE0D5] bg-[#FFFDF9] p-6 sm:p-9 lg:grid-cols-12">
        {/* Left Copy + Grading Guide */}
        <div className="lg:col-span-5">
          <p className="mb-1.5 text-xs font-semibold tracking-widest text-[#725534] uppercase">
            Halaman Jual &amp; Tukar Tambah
          </p>
          <h1 className="text-2xl font-semibold leading-tight text-[#2C221B] sm:text-3xl md:text-[36px]">
            Jual Cepat atau Tukar Tambah HP &amp; Laptop
          </h1>
          <p className="mj-subtitle mt-3 text-sm leading-relaxed sm:text-base">
            Isi data singkat HP, MacBook, laptop, atau iPad lama kamu — tim {STORE_NAME} langsung
            kirim taksiran wajar dalam 5 menit dan bisa COD area Jabodetabek.
          </p>
          <Link
            href="/katalog"
            className="mt-3 inline-flex text-xs font-semibold text-[#725534] underline decoration-[#8E6E46]/40 underline-offset-4 hover:text-[#2C221B]"
          >
            Mau beli unit baru atau bekas ready? Lihat Katalog →
          </Link>

          <div className="mt-6 space-y-4">
            {[
              {
                icon: Banknote,
                title: 'Taksiran Cepat & Langsung Cair',
                desc: 'Dinilai objektif sesuai kondisi fisik, BH%, dan kelengkapan. Transfer atau tunai saat COD.',
              },
              {
                icon: ArrowLeftRight,
                title: 'Tukar Tambah + Gratis Pindah Data',
                desc: 'Upgrade ke unit stok kami sekaligus dibantu migrasi data & iCloud sampai beres di tempat.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4ECE1] text-[#8E6E46]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#2C221B]">{title}</p>
                  <p className="mt-0.5 text-xs font-light leading-relaxed text-[#625448]">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Panduan Grading Fisik */}
          <div className="mt-7 rounded-xl border border-[#EAE0D5] bg-[#FAF7F2] p-4">
            <p className="text-xs font-semibold tracking-wider text-[#725534] uppercase">
              Panduan Grading Kondisi
            </p>
            <div className="mt-3 space-y-2.5">
              {GRADING_GUIDE.map((g) => (
                <div key={g.grade} className="text-xs">
                  <p className="font-semibold text-[#2C221B]">{g.grade}</p>
                  <p className="mt-0.5 font-light text-[#625448]">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7">
          <div className="grid grid-cols-2 gap-2.5">
            {(['Jual Cepat (Cash/Transfer)', 'Tukar Tambah Unit'] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setIntent(opt)}
                className={`h-11 rounded-full border text-xs font-medium transition-colors sm:text-sm ${
                  intent === opt
                    ? 'border-[#3A2E26] bg-[#3A2E26] text-[#FAF7F2]'
                    : 'border-[#DFD3C3] bg-white text-[#625448] hover:text-[#2C221B]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {intent === 'Tukar Tambah Unit' && (
              <div className="sm:col-span-2">
                <label htmlFor="ti-target" className="block text-sm font-medium text-[#2C221B]">
                  Pilih Target Unit Stok yang Diinginkan
                </label>
                <select
                  id="ti-target"
                  value={targetUnitId}
                  onChange={(e) => setTargetUnitId(e.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#8E6E46] bg-[#F4ECE1]/60 px-3 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
                >
                  {readyUnits.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.code} · {u.model} {u.storage} ({u.regionStatus}) — {formatRupiah(u.price)}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="ti-name" className="block text-sm font-medium text-[#2C221B]">
                Nama Lengkap
              </label>
              <input
                id="ti-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Ardi Wijaya"
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ti-phone" className="block text-sm font-medium text-[#2C221B]">
                Nomor WhatsApp Aktif
              </label>
              <input
                id="ti-phone"
                type="tel"
                inputMode="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] tabular-nums focus:border-[#8E6E46] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ti-device" className="block text-sm font-medium text-[#2C221B]">
                Jenis Perangkat
              </label>
              <select
                id="ti-device"
                value={deviceKind}
                onChange={(e) => setDeviceKind(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3 text-sm text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                <option value="Smartphone / HP">Smartphone / HP</option>
                <option value="MacBook / Laptop">MacBook / Laptop (ASUS, Lenovo, HP, Acer, DELL)</option>
                <option value="iPad / Tablet">iPad / Galaxy Tab / Tablet</option>
                <option value="Smartwatch / AirPods">Apple Watch / Smartwatch / AirPods</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ti-model" className="block text-sm font-medium text-[#2C221B]">
                Model / Tipe Perangkat
              </label>
              <input
                id="ti-model"
                type="text"
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Contoh: iPhone 15 Pro / MacBook Air M2 / Lenovo Slim 5 / Samsung S24"
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ti-storage" className="block text-sm font-medium text-[#2C221B]">
                RAM / Kapasitas Storage
              </label>
              <select
                id="ti-storage"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3 text-sm text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                {[
                  '64 GB',
                  '128 GB',
                  '256 GB',
                  '512 GB',
                  '1 TB',
                  '8 GB / 256 GB SSD',
                  '8 GB / 512 GB SSD',
                  '16 GB / 512 GB SSD',
                  '16 GB / 1 TB SSD',
                ].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ti-region" className="block text-sm font-medium text-[#2C221B]">
                Status Unit
              </label>
              <select
                id="ti-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3 text-sm text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                <option value="Ex-iBox">Ex-iBox / Resmi ID</option>
                <option value="Ex-Inter All Op">Ex-Inter All Operator</option>
                <option value="Ex-Inter WiFi Only">Ex-Inter (IMEI Terblokir / WiFi)</option>
                <option value="Resmi SEIN">Resmi SEIN (Samsung)</option>
                <option value="Resmi ID">Resmi Indonesia (Xiaomi / OPPO / vivo / realme / POCO)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ti-grade" className="block text-sm font-medium text-[#2C221B]">
                Perkiraan Kondisi Fisik
              </label>
              <select
                id="ti-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3 text-sm text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                {GRADING_GUIDE.map((g) => (
                  <option key={g.grade} value={g.grade}>
                    {g.grade}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ti-bh" className="block text-sm font-medium text-[#2C221B]">
                Battery Health (BH%)
              </label>
              <input
                id="ti-bh"
                type="number"
                min={40}
                max={100}
                value={bh}
                onChange={(e) => setBh(e.target.value)}
                placeholder="Contoh: 87"
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] tabular-nums focus:border-[#8E6E46] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ti-price" className="block text-sm font-medium text-[#2C221B]">
                Harga Harapan (Opsional)
              </label>
              <input
                id="ti-price"
                type="text"
                value={expectedPrice}
                onChange={(e) => setExpectedPrice(e.target.value)}
                placeholder="Contoh: Rp 7.500.000"
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] tabular-nums focus:border-[#8E6E46] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="ti-minus" className="block text-sm font-medium text-[#2C221B]">
                Catatan Kondisi / Minus
              </label>
              <input
                id="ti-minus"
                type="text"
                value={minus}
                onChange={(e) => setMinus(e.target.value)}
                placeholder="Misal: Fullset mulus, atau ada lecet tipis di bezel / Face ID off"
                className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="ti-urgent"
                className="flex min-h-[44px] items-center gap-2.5 rounded-lg border border-[#DFD3C3] bg-white px-3.5 py-2.5 text-xs font-medium text-[#2C221B]"
              >
                <input
                  id="ti-urgent"
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-[#3A2E26]"
                />
                <span>Butuh jual cepat / COD darurat hari ini</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="mj-btn-primary mt-6 h-12 w-full gap-2 px-5 text-sm"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Kirim ke WhatsApp untuk Taksiran Cepat</span>
          </button>
        </form>
      </div>
    </section>
  )
}
