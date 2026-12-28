'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Building2, Clock, Home, MessageCircle, ShieldCheck, Wrench } from 'lucide-react'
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

const QUICK_ISSUES: Array<{ label: string; type: ServiceTypeId; note: string }> = [
  { label: 'Baterai cepat habis / drop', type: 'battery', note: 'Baterai cepat habis / BH drop' },
  { label: 'Layar retak / bergaris', type: 'lcd', note: 'Layar retak / shadow / bergaris' },
  { label: 'Kaca belakang pecah', type: 'backdoor', note: 'Backdoor kaca pecah / retak' },
  { label: 'Susah ngecas / longgar', type: 'charging_port', note: 'Port charger longgar / tidak masuk' },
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

  useEffect(() => {
    if (typeof window === 'undefined') return
    const typeParam = new URLSearchParams(window.location.search).get('type')
    if (
      typeParam &&
      SERVICE_TYPES.some((item) => item.id === (typeParam as ServiceTypeId))
    ) {
      setServiceType(typeParam as ServiceTypeId)
    }
  }, [])

  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [exactModel, setExactModel] = useState('')
  const [issueNote, setIssueNote] = useState('')
  const [area, setArea] = useState<string>(JABODETABEK_AREAS[0])
  const [schedule, setSchedule] = useState('')
  const [isUrgent, setIsUrgent] = useState(false)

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
      `• Nama: ${customerName.trim() || '-'}\n` +
      `• No WA: ${customerPhone.trim() || '-'}\n` +
      `• Metode: ${method}\n` +
      `• Model HP: ${targetModel}\n` +
      `• Jenis Servis: ${activeServiceMeta.label}\n` +
      `• Estimasi Web: ${formatRupiah(activePrice.min)} – ${formatRupiah(activePrice.max)}\n` +
      `• Keluhan: ${issueNote.trim() || '-'}\n` +
      `• Area Jabodetabek: ${area}\n` +
      `• Rencana Jadwal: ${schedule.trim() || 'Secepatnya / fleksibel'}\n` +
      `• Status Urgent: ${isUrgent ? 'YA (Butuh darurat hari ini)' : 'Reguler'}\n\n` +
      `Mohon konfirmasi ketersediaan sparepart & jadwal teknisi ya.`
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
    <section id="servis" className="mj-container py-8 sm:py-12">
      {/* Top Info Strip */}
      <div className="mb-7 rounded-2xl border border-[#E2D4C1] bg-[#F4ECE1] px-5 py-4 sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#2C221B]">
            Pengerjaan 15–35 menit di depan mata · Garansi tertulis s.d. 6 bulan
          </p>
          <p className="mt-0.5 text-xs font-light text-[#625448]">
            Video pengecekan awal sebelum bongkar · Sparepart rapi · Area Bekasi &amp; Jabodetabek.
          </p>
        </div>
        <span className="mt-2 inline-block rounded-full bg-[#8E6E46] px-3.5 py-1 text-xs font-medium text-white sm:mt-0">
          Home Service &amp; Basecamp
        </span>
      </div>

      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold leading-tight text-[#2C221B] sm:text-3xl md:text-[38px]">
          Kalkulator Biaya &amp; Booking Servis HP
        </h1>
        <p className="mj-subtitle mt-2.5 text-sm leading-relaxed sm:text-base">
          Cek estimasi transparan sebelum pengerjaan. Pilih keluhan cepat di bawah atau atur model
          HP secara manual.
        </p>
      </div>

      {/* Quick Issue Presets */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-[#625448]">Keluhan populer:</span>
        {QUICK_ISSUES.map((q) => (
          <button
            key={q.label}
            type="button"
            onClick={() => {
              setServiceType(q.type)
              setIssueNote(q.note)
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs transition-colors ${
              serviceType === q.type
                ? 'bg-[#8E6E46] font-medium text-white'
                : 'border border-[#E2D4C1] bg-[#FFFDF9] text-[#625448] hover:border-[#8E6E46] hover:text-[#2C221B]'
            }`}
          >
            {q.label}
          </button>
        ))}
      </div>

      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Price Estimator */}
        <div className="rounded-2xl border border-[#EAE0D5] bg-[#FFFDF9] p-5 sm:p-7 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[#2C221B]">
              1. Pilih Perangkat &amp; Jenis Servis
            </h2>
            <div className="flex flex-wrap gap-1 rounded-2xl bg-[#F3ECE2] p-1">
              {(['iPhone', 'Samsung', 'Xiaomi / POCO', 'OPPO / vivo / Lainnya'] as ServiceBrand[]).map(
                (b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => handleBrandChange(b)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                      brand === b ? 'bg-[#8E6E46] text-white' : 'text-[#625448] hover:text-[#2C221B]'
                    }`}
                  >
                    {b}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="service-model" className="block text-sm font-medium text-[#2C221B]">
              Seri / Model HP
            </label>
            <select
              id="service-model"
              value={activeModelObj.model}
              onChange={(e) => setModelName(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
            >
              {modelsForBrand.map((m) => (
                <option key={m.model} value={m.model}>
                  {m.model}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5">
            <p className="text-sm font-medium text-[#2C221B]">Jenis Perbaikan</p>
            <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SERVICE_TYPES.map((st) => {
                const active = serviceType === st.id
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setServiceType(st.id)}
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-[#8E6E46] bg-[#F4ECE1]'
                        : 'border-[#EAE0D5] bg-white hover:border-[#8E6E46]/60'
                    }`}
                  >
                    <span className="text-sm font-semibold text-[#2C221B]">{st.label}</span>
                    <span className="mt-0.5 text-xs font-light leading-snug text-[#625448]">
                      {st.shortDesc}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Clean Estimate Summary Box */}
          <div className="mt-6 rounded-2xl bg-[#3A2E26] p-5 text-[#FAF7F2] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-light text-[#E7D8C5]">
                  Estimasi Biaya · {activeModelObj.model}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-[#FAF7F2] tabular-nums sm:text-[28px]">
                  {formatRupiah(activePrice.min)} – {formatRupiah(activePrice.max)}
                </p>
                {activePrice.note && (
                  <p className="mt-1 text-xs font-normal text-[#DFC59C]">{activePrice.note}</p>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#DFC59C]">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                {activeServiceMeta.label}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/12 pt-4 text-xs">
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#DFC59C]" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] font-light text-[#E7D8C5]">Estimasi Durasi</span>
                  <span className="font-medium text-[#FAF7F2] tabular-nums">
                    {activeServiceMeta.durationLabel}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#DFC59C]" aria-hidden="true" />
                <div>
                  <span className="block text-[11px] font-light text-[#E7D8C5]">Garansi</span>
                  <span className="font-medium text-[#FAF7F2]">{activeServiceMeta.warrantyLabel}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Booking Form */}
        <form
          onSubmit={handleBookingSubmit}
          className="flex flex-col justify-between rounded-2xl border border-[#EAE0D5] bg-[#FFFDF9] p-5 sm:p-7 lg:col-span-5"
        >
          <div>
            <h2 className="text-base font-semibold text-[#2C221B]">2. Form Booking Cepat</h2>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              {(
                [
                  { val: 'Home Service (Teknisi ke Lokasi)', label: 'Home Service', icon: Home },
                  { val: 'Datang ke Basecamp', label: 'Ke Basecamp', icon: Building2 },
                ] as const
              ).map(({ val, label, icon: Icon }) => {
                const active = method === val
                return (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMethod(val)}
                    className={`flex h-11 items-center justify-center gap-1.5 rounded-full border text-sm font-medium transition-colors ${
                      active
                        ? 'border-[#3A2E26] bg-[#3A2E26] text-[#FAF7F2]'
                        : 'border-[#DFD3C3] bg-white text-[#625448] hover:text-[#2C221B]'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <label htmlFor="bk-name" className="block text-sm font-medium text-[#2C221B]">
                  Nama Lengkap
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Reza Pratama"
                  className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="bk-phone" className="block text-sm font-medium text-[#2C221B]">
                  Nomor WhatsApp Aktif
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  inputMode="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] tabular-nums focus:border-[#8E6E46] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="bk-model" className="block text-sm font-medium text-[#2C221B]">
                  Model HP Spesifik
                </label>
                <input
                  id="bk-model"
                  type="text"
                  value={exactModel}
                  onChange={(e) => setExactModel(e.target.value)}
                  placeholder={`Default: ${activeModelObj.model}`}
                  className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="bk-issue" className="block text-sm font-medium text-[#2C221B]">
                  Keluhan Singkat
                </label>
                <input
                  id="bk-issue"
                  type="text"
                  required
                  value={issueNote}
                  onChange={(e) => setIssueNote(e.target.value)}
                  placeholder="Misal: BH 72% cepat habis / layar retak"
                  className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="bk-area" className="block text-sm font-medium text-[#2C221B]">
                    Kecamatan / Area
                  </label>
                  <select
                    id="bk-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3 text-sm text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
                  >
                    {JABODETABEK_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="bk-schedule" className="block text-sm font-medium text-[#2C221B]">
                    Jadwal Diinginkan
                  </label>
                  <input
                    id="bk-schedule"
                    type="text"
                    value={schedule}
                    onChange={(e) => setSchedule(e.target.value)}
                    placeholder="Misal: Besok 14.00"
                    className="mt-1 h-11 w-full rounded-lg border border-[#DFD3C3] bg-white px-3.5 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
                  />
                </div>
              </div>

              <label
                htmlFor="bk-urgent"
                className="flex min-h-[44px] items-center gap-2.5 rounded-lg border border-[#DFD3C3] bg-white px-3 py-2.5 text-xs font-medium text-[#2C221B]"
              >
                <input
                  id="bk-urgent"
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-[#3A2E26]"
                />
                <span>Servis darurat / butuh teknisi hari ini juga</span>
              </label>
            </div>
          </div>

          <div className="mt-6">
            <button
              type="submit"
              className="mj-btn-primary h-12 w-full gap-2 px-5 text-sm"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Booking via WhatsApp</span>
            </button>
            <p className="mt-2.5 text-center text-xs font-light text-[#8B7B6D]">
              Harga final &amp; ongkos transport (luar radius 5 km) dikonfirmasi dulu sebelum teknisi
              berangkat.
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
