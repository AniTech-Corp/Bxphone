'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, Laptop, Search, Smartphone, X } from 'lucide-react'
import { PHONE_PRODUCTS, type PhoneProduct } from '@/data/products'
import { formatRupiah } from '@/config/store'
import { SpatialTiltFrame, SpotlightSurface } from './MotionPrimitives'

interface HeroSearchSectionProps {
  searchQuery: string
  onSearchChange: (q: string) => void
  onInspectUnit?: (unit: PhoneProduct) => void
}

type ConditionTier = 'mulus' | 'normal' | 'minus'

const CONDITION_TIERS: Array<{ id: ConditionTier; label: string; minRatio: number; maxRatio: number }> = [
  { id: 'mulus', label: 'Mulus', minRatio: 0.72, maxRatio: 0.8 },
  { id: 'normal', label: 'Normal', minRatio: 0.62, maxRatio: 0.7 },
  { id: 'minus', label: 'Ada Minus', minRatio: 0.45, maxRatio: 0.56 },
]

const SHOWCASE_IDS = ['ip-15-pro-256-nt', 'mb-air-m2-256-md', 'ss-s23-ultra-256', 'tb-ipad-pro-m2-128']

function mapDeviceParam(deviceType: PhoneProduct['deviceType']): string {
  if (deviceType === 'Laptop & MacBook') return 'MacBook / Laptop'
  if (deviceType === 'iPad & Tablet') return 'iPad / Tablet'
  if (deviceType === 'Watch & Audio') return 'Smartwatch / AirPods'
  return 'Smartphone / HP'
}

function roundTo50k(val: number): number {
  return Math.round(val / 50000) * 50000
}

export const HeroSearchSection: React.FC<HeroSearchSectionProps> = ({
  searchQuery,
  onSearchChange,
}) => {
  const router = useRouter()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [highlightIdx, setHighlightIdx] = useState(-1)
  const [activeDeviceIdx, setActiveDeviceIdx] = useState(0)
  const [conditionTier, setConditionTier] = useState<ConditionTier>('mulus')
  const wrapperRef = useRef<HTMLDivElement>(null)

  const showcaseDevices = useMemo(() => {
    const mapped = SHOWCASE_IDS.map((id) => PHONE_PRODUCTS.find((p) => p.id === id)).filter(
      (p): p is PhoneProduct => Boolean(p),
    )
    return mapped.length > 0 ? mapped : PHONE_PRODUCTS.slice(0, 4)
  }, [])

  const activeDevice = showcaseDevices[activeDeviceIdx] ?? showcaseDevices[0]
  const activeTier = CONDITION_TIERS.find((t) => t.id === conditionTier) ?? CONDITION_TIERS[0]
  const estMin = roundTo50k(activeDevice.price * activeTier.minRatio)
  const estMax = roundTo50k(activeDevice.price * activeTier.maxRatio)

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  const matchedDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return PHONE_PRODUCTS.slice(0, 5)
    return PHONE_PRODUCTS.filter((u) => {
      const hay =
        `${u.brand} ${u.model} ${u.deviceType} ${u.seriesCategory} ${u.storage}`.toLowerCase()
      return hay.includes(q)
    }).slice(0, 5)
  }, [searchQuery])

  const goToSellForm = (modelText?: string, deviceText?: string, brandText?: string) => {
    const params = new URLSearchParams()
    if (modelText?.trim()) params.set('model', modelText.trim())
    if (deviceText?.trim()) params.set('device', deviceText.trim())
    if (brandText?.trim()) params.set('brand', brandText.trim())
    const qs = params.toString()
    router.push(qs ? `/jual-hp?${qs}` : '/jual-hp')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (highlightIdx >= 0 && highlightIdx < matchedDevices.length) {
      const picked = matchedDevices[highlightIdx]
      setDropdownOpen(false)
      goToSellForm(
        `${picked.model} ${picked.storage}`,
        mapDeviceParam(picked.deviceType),
        picked.brand,
      )
      return
    }
    setDropdownOpen(false)
    goToSellForm(searchQuery)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!dropdownOpen) {
      if (e.key === 'ArrowDown') {
        setDropdownOpen(true)
        setHighlightIdx(0)
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightIdx((prev) => (prev + 1) % Math.max(1, matchedDevices.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightIdx((prev) => (prev <= 0 ? Math.max(0, matchedDevices.length - 1) : prev - 1))
    } else if (e.key === 'Escape') {
      setDropdownOpen(false)
      setHighlightIdx(-1)
    }
  }

  const shortTabLabel = (model: string) => {
    if (model.includes('iPhone')) return 'iPhone 15 Pro'
    if (model.includes('MacBook')) return 'MacBook M2'
    if (model.includes('S23')) return 'S23 Ultra'
    if (model.includes('iPad')) return 'iPad Pro'
    return model
  }

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-[#E5D9CA] bg-[#FAF7F2] py-10 sm:py-14 lg:py-16"
    >
      {/* V0-Inspired Masked Architectural Grid Backdrop */}
      <div
        aria-hidden="true"
        className="bg-warm-grid pointer-events-none absolute inset-0"
        style={{
          WebkitMaskImage: 'radial-gradient(ellipse 78% 72% at 50% 35%, #000 35%, transparent 100%)',
          maskImage: 'radial-gradient(ellipse 78% 72% at 50% 35%, #000 35%, transparent 100%)',
        }}
      />

      <div className="mj-container relative z-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 Columns: Editorial Typography + Search + Quiet Ecosystem Links */}
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-[0.16em] text-[#725534] uppercase">
              Platform Jual Beli Gadget · Jabodetabek
            </p>

            <h1 className="font-editorial mt-3 text-[40px] font-semibold leading-[1.02] tracking-[-0.02em] text-[#2C221B] sm:text-[52px] lg:text-[64px]">
              Jual Gadget Lama dengan{' '}
              <span className="italic text-[#725534]">Harga Terbaik</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm font-light leading-relaxed text-[#5A4C41] sm:text-base lg:text-[17px]">
              Dapatkan estimasi harga transparan dalam hitungan menit untuk smartphone, laptop,
              tablet, dan perangkat elektronik lainnya. Pemeriksaan terbuka, data aman, dan dana
              langsung cair.
            </p>

            {/* Elevated Search + Primary CTA */}
            <div ref={wrapperRef} className="relative mt-7 max-w-xl">
              <form
                onSubmit={handleSubmit}
                className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
              >
                <div className="relative flex flex-1 items-center rounded-xl border border-[#CFC0AC] bg-[#FFFDF9] shadow-[0_8px_24px_-12px_rgba(44,34,27,0.16)] transition-all focus-within:border-[#8E6E46] focus-within:ring-2 focus-within:ring-[#8E6E46]/20">
                  <label htmlFor="hero-device-search" className="sr-only">
                    Cari merek atau model perangkat yang ingin dijual
                  </label>
                  <Search
                    className="pointer-events-none ml-4 h-5 w-5 shrink-0 text-[#8E6E46]"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-device-search"
                    type="search"
                    autoComplete="off"
                    value={searchQuery}
                    onFocus={() => setDropdownOpen(true)}
                    onChange={(e) => {
                      onSearchChange(e.target.value)
                      setDropdownOpen(true)
                      setHighlightIdx(-1)
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Cari merek atau model (iPhone 15, MacBook)..."
                    className="h-12 w-full bg-transparent px-3 text-sm text-[#2C221B] placeholder-[#7C6D60] focus:outline-none sm:h-[54px] sm:text-[15px]"
                  />
                  {searchQuery.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        onSearchChange('')
                        setHighlightIdx(-1)
                      }}
                      aria-label="Hapus pencarian"
                      className="mr-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#625448] hover:bg-[#F3ECE2]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#2C221B] px-7 text-sm font-semibold text-[#FAF7F2] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_10px_20px_-8px_rgba(44,34,27,0.45)] transition-all hover:-translate-y-0.5 hover:bg-[#3A2E26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534] sm:h-[54px] sm:text-[15px]"
                >
                  <span>Mulai Jual</span>
                  <ArrowRight className="h-4 w-4 text-[#E6C99E]" aria-hidden="true" />
                </button>
              </form>

              {dropdownOpen && (
                <div
                  role="listbox"
                  aria-label="Saran merek dan model perangkat"
                  className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#DFD3C3] bg-[#FFFDF9] text-left shadow-[0_20px_40px_-16px_rgba(44,34,27,0.22)]"
                >
                  {searchQuery.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false)
                        goToSellForm(searchQuery)
                      }}
                      className="flex min-h-[52px] w-full items-center justify-between gap-3 border-b border-[#EFE6DA] bg-[#F4ECE1]/70 px-4 py-2.5 text-left hover:bg-[#F4ECE1]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#2C221B]">
                          Cek estimasi jual &ldquo;{searchQuery.trim()}&rdquo;
                        </p>
                        <p className="text-xs text-[#5E5044]">
                          Isi kondisi singkat di formulir taksiran
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-[#725534]">
                        Cek harga →
                      </span>
                    </button>
                  )}

                  {matchedDevices.length > 0 && (
                    <div className="max-h-72 overflow-y-auto py-2">
                      <p className="px-4 pb-1.5 pt-1 font-mono text-[11px] font-medium tracking-wider text-[#7C6D60] uppercase">
                        Model Populer
                      </p>
                      {matchedDevices.map((unit, idx) => {
                        const DeviceIcon =
                          unit.deviceType === 'Laptop & MacBook' ? Laptop : Smartphone
                        return (
                          <button
                            key={unit.id}
                            type="button"
                            role="option"
                            aria-selected={highlightIdx === idx}
                            onClick={() => {
                              setDropdownOpen(false)
                              goToSellForm(
                                `${unit.model} ${unit.storage}`,
                                mapDeviceParam(unit.deviceType),
                                unit.brand,
                              )
                            }}
                            className={`flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2 text-left transition-colors ${
                              highlightIdx === idx ? 'bg-[#F4ECE1]' : 'hover:bg-[#FAF7F2]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F4ECE1] text-[#8E6E46]">
                                <DeviceIcon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-[#2C221B]">
                                  {unit.model} {unit.storage}
                                </p>
                                <p className="truncate text-xs text-[#5E5044]">
                                  {unit.brand} · {unit.deviceType}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-[#725534]">
                              Taksir →
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Crisp Trust Markers */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#5A4C41] sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#8E6E46]" strokeWidth={2.3} aria-hidden="true" />
                Estimasi 5 menit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#8E6E46]" strokeWidth={2.3} aria-hidden="true" />
                COD &amp; Basecamp Bekasi
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-[#8E6E46]" strokeWidth={2.3} aria-hidden="true" />
                Dana langsung cair
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[#E5D9CA] pt-4 text-xs text-[#5E5044] sm:text-sm">
              <span>Layanan lain:</span>
              <Link
                href="/katalog"
                className="inline-flex min-h-[36px] items-center font-semibold text-[#725534] underline-offset-4 hover:text-[#2C221B] hover:underline"
              >
                Lihat Katalog Beli
              </Link>
              <Link
                href="/servis"
                className="inline-flex min-h-[36px] items-center font-semibold text-[#725534] underline-offset-4 hover:text-[#2C221B] hover:underline"
              >
                Servis &amp; Home Service
              </Link>
            </div>
          </div>

          {/* Right 5 Columns: SIGNATURE Interactive 3D Hardware Appraisal Workbench */}
          <div className="lg:col-span-5">
            <SpatialTiltFrame>
              <SpotlightSurface
                variant="dark"
                className="rounded-3xl border border-[#4A3B31] bg-[#2C221B] p-5 text-[#FAF7F2] shadow-[0_28px_60px_-24px_rgba(44,34,27,0.55)] sm:p-6"
              >
                {/* Top Header Strip */}
                <div className="flex items-center justify-between gap-2 pb-4">
                  <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#E6C99E] uppercase">
                    Simulasi Taksiran Cepat
                  </span>
                  <span className="font-mono text-[11px] text-[#DFD2C2]">
                    {activeDevice.brand} · {activeDevice.storage}
                  </span>
                </div>

                {/* Spring-Gliding Device Switcher (Motion.dev layoutId) */}
                <div
                  role="tablist"
                  aria-label="Pilih contoh perangkat untuk simulasi taksiran"
                  className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#231B15] p-1.5 sm:grid-cols-4"
                >
                  {showcaseDevices.map((dev, idx) => {
                    const selected = idx === activeDeviceIdx
                    return (
                      <button
                        key={dev.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveDeviceIdx(idx)}
                        className="relative min-h-[38px] rounded-xl px-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C99E]"
                      >
                        {selected && (
                          <motion.div
                            layoutId="hero-device-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-[#FAF7F2]"
                          />
                        )}
                        <span
                          className={`relative z-10 block truncate ${
                            selected ? 'font-semibold text-[#2C221B]' : 'text-[#DFD2C2] hover:text-white'
                          }`}
                        >
                          {shortTabLabel(dev.model)}
                        </span>
                      </button>
                    )
                  })}
                </div>

                {/* Framed Luminous Hardware Stage */}
                <div className="mt-4 flex h-44 items-center justify-center overflow-hidden rounded-2xl border border-[#DFD3C3]/20 bg-[#FAF7F2] px-6 py-4 sm:h-48">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeDevice.id}
                      src={activeDevice.imageUrl}
                      alt={`${activeDevice.model} ${activeDevice.storage}`}
                      width={200}
                      height={160}
                      fetchPriority="high"
                      initial={{ opacity: 0, y: 10, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.97 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="max-h-36 w-auto object-contain mix-blend-multiply sm:max-h-40"
                    />
                  </AnimatePresence>
                </div>

                {/* Condition Tier Selector + Live Computed Indicative Range */}
                <div className="mt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#DFD2C2]">Pilih kondisi fisik:</span>
                    <div
                      role="tablist"
                      aria-label="Pilih kondisi perangkat"
                      className="inline-flex rounded-lg border border-white/10 bg-[#231B15] p-0.5"
                    >
                      {CONDITION_TIERS.map((tier) => {
                        const active = conditionTier === tier.id
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setConditionTier(tier.id)}
                            className="relative min-h-[32px] rounded-md px-2.5 text-[11px] font-medium transition-colors"
                          >
                            {active && (
                              <motion.div
                                layoutId="hero-cond-pill"
                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                className="absolute inset-0 rounded-md bg-[#8E6E46]"
                              />
                            )}
                            <span className={`relative z-10 ${active ? 'text-white' : 'text-[#DFD2C2]'}`}>
                              {tier.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="mt-3.5 rounded-2xl border border-white/10 bg-[#231B15]/90 px-4 py-3.5">
                    <p className="text-[11px] text-[#DFD2C2]">
                      Kisaran referensi pasar ({activeDevice.model}):
                    </p>
                    <p className="mt-1 font-mono text-lg font-medium tracking-tight text-[#E6C99E] tabular-nums sm:text-xl">
                      {formatRupiah(estMin)} - {formatRupiah(estMax)}
                    </p>
                    <p className="mt-1 text-[11px] text-[#DFD2C2]/80">
                      Estimasi indikatif · nilai final dikonfirmasi saat pengecekan fisik
                    </p>
                  </div>
                </div>

                <Link
                  href={`/jual-hp?model=${encodeURIComponent(`${activeDevice.model} ${activeDevice.storage}`)}&device=${encodeURIComponent(mapDeviceParam(activeDevice.deviceType))}&brand=${encodeURIComponent(activeDevice.brand)}`}
                  className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#FAF7F2] px-5 text-sm font-semibold text-[#2C221B] transition-colors hover:bg-[#EFE5D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E6C99E]"
                >
                  <span>Lanjut Taksir {shortTabLabel(activeDevice.model)}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </SpotlightSurface>
            </SpatialTiltFrame>
          </div>
        </div>
      </div>
    </section>
  )
}
