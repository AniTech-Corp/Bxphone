'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Check, MessageCircle } from 'lucide-react'
import {
  JABODETABEK_AREAS,
  SERVICE_PRICING,
  SERVICE_TYPES,
  type ServiceBrand,
  type ServiceTypeId,
} from '@/data/services'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'
import { sendLeadToJarvis } from '@/lib/jarvis-client'

type ServiceMethod = 'Home Service (Teknisi ke Lokasi)' | 'Datang ke Basecamp'

const BRAND_TABS: ServiceBrand[] = [
  'iPhone',
  'Samsung',
  'Xiaomi / POCO',
  'OPPO / vivo / Lainnya',
]

export const ServiceBookingSection: React.FC = () => {
  const [brand, setBrand] = useState<ServiceBrand>('iPhone')
  const modelsForBrand = useMemo(
    () => SERVICE_PRICING.filter((item) => item.brand === brand),
    [brand],
  )
  const [modelName, setModelName] = useState<string>(SERVICE_PRICING[2].model)
  const [serviceType, setServiceType] = useState<ServiceTypeId>('battery')
  const [method, setMethod] = useState<ServiceMethod>('Home Service (Teknisi ke Lokasi)')

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [exactModel, setExactModel] = useState('')
  const [issueNote, setIssueNote] = useState('')
  const [area, setArea] = useState<string>(JABODETABEK_AREAS[0])
  const [schedule, setSchedule] = useState('')
  const [isUrgent, setIsUrgent] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const typeParam = params.get('type')
    const modelParam = params.get('model')
    if (typeParam && SERVICE_TYPES.some((item) => item.id === (typeParam as ServiceTypeId))) {
      setServiceType(typeParam as ServiceTypeId)
    }
    if (modelParam && modelParam.trim()) {
      setExactModel(modelParam.trim())
    }
  }, [])

  const handleBrandChange = (nextBrand: ServiceBrand) => {
    setBrand(nextBrand)
    const first = SERVICE_PRICING.find((m) => m.brand === nextBrand)
    if (first) setModelName(first.model)
  }

  const activeModelObj =
    modelsForBrand.find((m) => m.model === modelName) ?? modelsForBrand[0]
  const activeServiceMeta =
    SERVICE_TYPES.find((s) => s.id === serviceType) ?? SERVICE_TYPES[0]
  const activePrice = activeModelObj.prices[serviceType]

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const targetModel = exactModel.trim() || activeModelObj.model
    const msg =
      `Halo ${STORE_NAME}, saya mau booking servis HP:\n` +
      `Nama: ${customerName.trim() || '-'}\n` +
      `No WA: ${customerPhone.trim() || '-'}\n` +
      `Metode: ${method}\n` +
      `Model HP: ${targetModel}\n` +
      `Jenis Servis: ${activeServiceMeta.label}\n` +
      `Estimasi: ${formatRupiah(activePrice.min)} - ${formatRupiah(activePrice.max)}\n` +
      `Keluhan: ${issueNote.trim() || '-'}\n` +
      `Area: ${area}\n` +
      `Jadwal: ${schedule.trim() || 'Fleksibel'}\n` +
      `Prioritas: ${isUrgent ? 'Urgent (hari ini)' : 'Reguler'}`

    void sendLeadToJarvis({
      leadType: 'booking_servis',
      customerName: customerName.trim() || 'Pelanggan Servis',
      customerPhone: customerPhone.trim(),
      itemTitle: `Servis ${activeServiceMeta.label} (${targetModel})`,
      itemCode: serviceType.toUpperCase(),
      quantity: 1,
      unitPrice: activePrice.max,
      totalAmount: activePrice.max,
      isUrgent,
      notes: `${method} | Area: ${area} | Jadwal: ${schedule.trim() || 'Fleksibel'} | Keluhan: ${issueNote.trim() || '-'}`,
    })
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="servis" className="bg-[#FAF7F2] pb-16 pt-8 sm:pb-24 sm:pt-16">
      <div className="mj-container">
        {/* Clean Editorial Page Heading */}
        <div className="max-w-2xl pb-8 sm:pb-12">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#725534]">
            Servis &amp; Home Service
          </p>
          <h1 className="font-editorial mt-2 text-[clamp(1.85rem,4vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#2C221B] sm:mt-2.5">
            Cek tarif &amp; booking servis.
          </h1>
          <p className="mt-3 max-w-lg text-[14px] leading-[1.6] text-[#5A4C41] sm:mt-3.5 sm:text-[15px] sm:leading-[1.65]">
            Pengerjaan langsung di depan mata area Bekasi &amp; Jabodetabek, lengkap dengan video
            cek awal dan garansi tertulis.
          </p>
        </div>

        {/* Open 2-Column Editorial Split (No Box Soup) */}
        <div className="grid grid-cols-1 gap-10 border-t border-[#E2D8CA] pt-8 lg:grid-cols-12 lg:gap-0 lg:pt-12">
          {/* Left: Estimator & Service List */}
          <div className="lg:col-span-6 lg:pr-12 xl:pr-16">
            <h2 className="text-sm font-semibold text-[#2C221B]">
              1. Pilih perangkat &amp; jenis perbaikan
            </h2>

            {/* Minimal Underline Brand Tabs */}
            <div
              role="tablist"
              aria-label="Merek perangkat servis"
              className="no-scrollbar mt-5 flex gap-5 overflow-x-auto border-b border-[#E2D8CA]"
            >
              {BRAND_TABS.map((b) => {
                const active = brand === b
                return (
                  <button
                    key={b}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleBrandChange(b)}
                    className={`relative min-h-[44px] shrink-0 whitespace-nowrap pb-2 text-sm transition-colors ${
                      active
                        ? 'font-semibold text-[#2C221B]'
                        : 'font-normal text-[#625448] hover:text-[#2C221B]'
                    }`}
                  >
                    <span>{b}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#2C221B]"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            {/* Minimal Model Select */}
            <div className="mt-6">
              <label
                htmlFor="service-model"
                className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]"
              >
                Seri / Model HP
              </label>
              <select
                id="service-model"
                value={activeModelObj.model}
                onChange={(e) => setModelName(e.target.value)}
                className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-[15px] font-medium text-[#2C221B] focus:border-[#725534]"
              >
                {modelsForBrand.map((m) => (
                  <option key={m.model} value={m.model}>
                    {m.model}
                  </option>
                ))}
              </select>
            </div>

            {/* Hairline-Divided Service Menu with Inline Prices */}
            <div className="mt-8">
              <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]">
                Pilih layanan
              </p>
              <div className="divide-y divide-[#E2D8CA] border-y border-[#E2D8CA]">
                {SERVICE_TYPES.map((st) => {
                  const active = serviceType === st.id
                  const price = activeModelObj.prices[st.id]
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setServiceType(st.id)}
                      aria-pressed={active}
                      className={`flex w-full items-start justify-between gap-4 py-4 text-left transition-colors ${
                        active ? 'text-[#2C221B]' : 'text-[#5A4C41] hover:text-[#2C221B]'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          aria-hidden="true"
                          className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            active
                              ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                              : 'border-[#B9A489] bg-transparent'
                          }`}
                        >
                          {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm sm:text-[15px] ${
                              active ? 'font-semibold text-[#2C221B]' : 'font-medium'
                            }`}
                          >
                            {st.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[#625448]">
                            {st.durationLabel} · {st.warrantyLabel}
                          </p>
                          {active && price.note && (
                            <p className="mt-1 text-xs text-[#725534]">{price.note}</p>
                          )}
                        </div>
                      </div>

                      <p
                        className={`shrink-0 whitespace-nowrap text-right text-xs font-semibold tabular-nums sm:text-sm ${
                          active ? 'text-[#2C221B]' : 'text-[#5A4C41]'
                        }`}
                      >
                        {formatRupiah(price.min)}
                        <span className="block text-[11px] font-normal text-[#625448]">
                          s.d. {formatRupiah(price.max)}
                        </span>
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right: Clean Booking Form */}
          <form
            onSubmit={handleBookingSubmit}
            className="lg:col-span-6 lg:border-l lg:border-[#E2D8CA] lg:pl-12 xl:pl-16"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-6">
              <div>
                <h2 className="text-sm font-semibold text-[#2C221B]">2. Detail booking</h2>
                <p className="mt-1 text-xs text-[#625448]">
                  {activeModelObj.model} · {activeServiceMeta.label}
                </p>
              </div>
              <p className="text-lg font-semibold tracking-tight text-[#2C221B] tabular-nums">
                {formatRupiah(activePrice.min)} - {formatRupiah(activePrice.max)}
              </p>
            </div>

            {/* Minimal Underline Method Switch */}
            <div
              role="group"
              aria-label="Metode pengerjaan"
              className="flex gap-6 border-b border-[#E2D8CA]"
            >
              {(
                [
                  { val: 'Home Service (Teknisi ke Lokasi)', label: 'Home Service' },
                  { val: 'Datang ke Basecamp', label: 'Datang ke Basecamp' },
                ] as const
              ).map((item) => {
                const active = method === item.val
                return (
                  <button
                    key={item.val}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMethod(item.val)}
                    className={`relative min-h-[44px] pb-2 text-sm transition-colors ${
                      active
                        ? 'font-semibold text-[#2C221B]'
                        : 'font-normal text-[#625448] hover:text-[#2C221B]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#2C221B]"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <div className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="bk-name"
                    className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]"
                  >
                    Nama Lengkap
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nama lengkap"
                    className="mt-1 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#725534]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bk-phone"
                    className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]"
                  >
                    Nomor WhatsApp
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    inputMode="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="mt-1 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] placeholder-[#625448]/70 tabular-nums focus:border-[#725534]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="bk-model"
                    className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]"
                  >
                    Model Spesifik (opsional)
                  </label>
                  <input
                    id="bk-model"
                    type="text"
                    value={exactModel}
                    onChange={(e) => setExactModel(e.target.value)}
                    placeholder={activeModelObj.model}
                    className="mt-1 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#725534]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="bk-schedule"
                    className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]"
                  >
                    Jadwal Diinginkan
                  </label>
                  <input
                    id="bk-schedule"
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="Contoh: Besok 14.00"
                    className="mt-1 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#725534]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="bk-issue"
                  className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]"
                >
                  Keluhan Singkat
                </label>
                <input
                  id="bk-issue"
                  type="text"
                  required
                  value={issueNote}
                  onChange={(e) => setIssueNote(e.target.value)}
                  placeholder="Contoh: Baterai cepat habis atau layar retak"
                  className="mt-1 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#725534]"
                />
              </div>

              <div>
                <label
                  htmlFor="bk-area"
                  className="block text-[11px] font-medium uppercase tracking-[0.16em] text-[#625448]"
                >
                  Area Layanan
                </label>
                <select
                  id="bk-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="mt-1 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] focus:border-[#725534]"
                >
                  {JABODETABEK_AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <label
                htmlFor="bk-urgent"
                className="flex min-h-[44px] items-center gap-3 pt-1 text-sm text-[#2C221B]"
              >
                <input
                  id="bk-urgent"
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-[#2C221B]"
                />
                <span>Butuh teknisi hari ini (prioritas urgent)</span>
              </label>
            </div>

            <div className="mt-8">
              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#2C221B] px-7 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E26] sm:w-auto sm:min-w-[240px]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Booking via WhatsApp</span>
              </button>
              <p className="mt-3 text-xs text-[#625448]">
                Harga akhir &amp; biaya transport (di luar radius 5 km) dikonfirmasi terlebih
                dahulu sebelum teknisi berangkat.
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
