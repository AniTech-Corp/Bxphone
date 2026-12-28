'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, MessageCircle, RotateCcw, Search, ShieldCheck, X } from 'lucide-react'
import {
  ALL_BRANDS,
  DEVICE_CATEGORIES,
  PHONE_PRODUCTS,
  type DeviceCategory,
  type PhoneBrand,
  type PhoneProduct,
  type PhoneSeriesCategory,
  type UnitConditionType,
  type UnitRegionStatus,
} from '@/data/products'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'
import { PhoneVisual } from './PhoneVisual'
import { UnitCard } from './UnitCard'

type DeviceFilter = 'Semua' | DeviceCategory
type BrandFilter = 'Semua' | PhoneBrand
type ConditionFilter = 'Semua' | UnitConditionType
type RegionFilter = 'Semua' | UnitRegionStatus
type SeriesFilter = 'Semua' | PhoneSeriesCategory
type PriceRangeFilter = 'semua' | 'under5' | '5to10' | 'over10'
type SortOption = 'terbaru' | 'termurah' | 'termahal'

interface CatalogSectionProps {
  searchQuery?: string
  onSearchChange?: (q: string) => void
  onClearSearch?: () => void
  deviceTypeFilter?: DeviceFilter
  brandFilter?: BrandFilter
  conditionFilter?: ConditionFilter
  regionFilter?: RegionFilter
  seriesFilter?: SeriesFilter
  onDeviceTypeChange?: (d: DeviceFilter) => void
  onBrandChange?: (b: BrandFilter) => void
  onConditionChange?: (c: ConditionFilter) => void
  onRegionChange?: (r: RegionFilter) => void
  onSeriesChange?: (s: SeriesFilter) => void
  onInspectUnit: (unit: PhoneProduct) => void
  onOrderUnit?: (unit: PhoneProduct) => void
  wishlist: string[]
  onToggleWishlist: (id: string) => void
}

const PRICE_RANGE_OPTIONS: Array<{ id: PriceRangeFilter; label: string }> = [
  { id: 'semua', label: 'Semua Harga' },
  { id: 'under5', label: '< Rp 5 Juta' },
  { id: '5to10', label: 'Rp 5 – 10 Juta' },
  { id: 'over10', label: '> Rp 10 Juta' },
]

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  searchQuery = '',
  onSearchChange,
  onClearSearch,
  deviceTypeFilter,
  brandFilter,
  conditionFilter,
  regionFilter,
  seriesFilter,
  onDeviceTypeChange,
  onBrandChange,
  onConditionChange,
  onRegionChange,
  onSeriesChange,
  onInspectUnit,
  wishlist,
  onToggleWishlist,
}) => {
  const [internalSearch, setInternalSearch] = useState('')
  const [internalDeviceType, setInternalDeviceType] = useState<DeviceFilter>('Semua')
  const [internalBrand, setInternalBrand] = useState<BrandFilter>('Semua')
  const [internalCondition, setInternalCondition] = useState<ConditionFilter>('Semua')
  const [internalRegion, setInternalRegion] = useState<RegionFilter>('Semua')
  const [internalSeries, setInternalSeries] = useState<SeriesFilter>('Semua')
  const activeQuery = onSearchChange ? searchQuery : internalSearch
  const setQuery = onSearchChange ?? setInternalSearch
  const deviceType = deviceTypeFilter ?? internalDeviceType
  const brand = brandFilter ?? internalBrand
  const condition = conditionFilter ?? internalCondition
  const region = regionFilter ?? internalRegion
  const series = seriesFilter ?? internalSeries
  const setDeviceType = onDeviceTypeChange ?? setInternalDeviceType
  const setBrand = onBrandChange ?? setInternalBrand
  const setCondition = onConditionChange ?? setInternalCondition
  const setRegion = onRegionChange ?? setInternalRegion
  const setSeries = onSeriesChange ?? setInternalSeries
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('semua')
  const [sortBy, setSortBy] = useState<SortOption>('terbaru')

  const resetAllFilters = () => {
    setDeviceType('Semua')
    setBrand('Semua')
    setCondition('Semua')
    setRegion('Semua')
    setSeries('Semua')
    setPriceRange('semua')
    setQuery('')
    onClearSearch?.()
  }

  const hasActiveFilter =
    deviceType !== 'Semua' ||
    brand !== 'Semua' ||
    condition !== 'Semua' ||
    region !== 'Semua' ||
    series !== 'Semua' ||
    priceRange !== 'semua' ||
    activeQuery.trim().length > 0

  const filtered = useMemo(() => {
    const q = activeQuery.trim().toLowerCase()
    const list = PHONE_PRODUCTS.filter((u) => {
      const unitCond: UnitConditionType = u.condition ?? 'Bekas Terkurasi'
      if (deviceType !== 'Semua' && u.deviceType !== deviceType) return false
      if (brand !== 'Semua' && u.brand !== brand) return false
      if (condition !== 'Semua' && unitCond !== condition) return false
      if (region !== 'Semua' && u.regionStatus !== region) return false
      if (series !== 'Semua' && u.seriesCategory !== series) return false
      if (priceRange === 'under5' && u.price >= 5000000) return false
      if (priceRange === '5to10' && (u.price < 5000000 || u.price > 10000000)) return false
      if (priceRange === 'over10' && u.price <= 10000000) return false
      if (q) {
        const hay =
          `${u.code} ${u.deviceType} ${unitCond} ${u.brand} ${u.model} ${u.seriesCategory} ${u.storage} ${u.color} ${u.regionStatus}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    return [...list].sort((a, b) => {
      if (a.stockStatus !== b.stockStatus) return a.stockStatus === 'Ready' ? -1 : 1
      if (sortBy === 'termurah') return a.price - b.price
      if (sortBy === 'termahal') return b.price - a.price
      return (a.popularRank ?? 99) - (b.popularRank ?? 99)
    })
  }, [deviceType, brand, condition, region, series, priceRange, sortBy, activeQuery])

  return (
    <section id="stok-hp" className="scroll-mt-20 bg-[#FAF7F2] py-8 md:py-12">
      <div className="mj-container">
        <div className="mb-6 flex flex-col items-start justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="mb-1.5 text-xs font-semibold tracking-widest text-[#725534] uppercase">
              Etalase Beli · Baru &amp; Bekas Bergaransi
            </p>
            <h1 className="text-2xl font-semibold leading-tight text-[#2C221B] sm:text-3xl lg:text-[40px] lg:leading-[1.1]">
              Katalog HP, MacBook &amp; Laptop Ready
            </h1>
            <p className="mj-subtitle mt-2 text-sm sm:text-base lg:text-lg">
              Pilihan unit baru segel resmi &amp; bekas lolos cek 3uTools/QC lengkap dengan garansi
              tertulis.
            </p>
          </div>
          <div className="flex flex-col items-start gap-1 md:items-end">
            <p className="text-sm font-normal text-[#625448] tabular-nums">
              Menampilkan <strong className="font-semibold text-[#2C221B]">{filtered.length}</strong>{' '}
              dari {PHONE_PRODUCTS.length} unit
            </p>
            <Link
              href="/jual-hp"
              className="text-xs font-semibold text-[#725534] underline decoration-[#8E6E46]/40 underline-offset-4 hover:text-[#2C221B]"
            >
              Mau jual gadget lamamu? Cek harga jual →
            </Link>
          </div>
        </div>

        {/* Clean Single-Panel Search + Dropdown Toolbar */}
        <div className="mb-6 rounded-2xl border border-[#EAE0D5] bg-[#FFFDF9] p-3.5 shadow-[0_2px_10px_rgba(44,34,27,0.03)] sm:p-4">
          <div className="relative mb-3">
            <label htmlFor="catalog-search" className="sr-only">
              Cari produk di katalog
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B7B6D]"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={activeQuery}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari model, merek, kode unit, atau kondisi (mis. iPhone 15, MacBook, Lenovo, Baru)..."
              className="h-11 w-full rounded-xl border border-[#DFD3C3] bg-white pl-10 pr-10 text-sm text-[#2C221B] placeholder-[#8B7B6D] focus:border-[#8E6E46] focus:outline-none"
            />
            {activeQuery.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Hapus kata pencarian"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#625448] hover:bg-[#F3ECE2]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <div>
              <label htmlFor="filter-device" className="mb-1 block text-[11px] font-medium text-[#8B7B6D]">
                Kategori
              </label>
              <select
                id="filter-device"
                value={deviceType}
                onChange={(e) => {
                  setDeviceType(e.target.value as DeviceFilter)
                  setSeries('Semua')
                }}
                className="h-11 w-full rounded-xl border border-[#DFD3C3] bg-white px-3 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                <option value="Semua">Semua Perangkat</option>
                {DEVICE_CATEGORIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-brand" className="mb-1 block text-[11px] font-medium text-[#8B7B6D]">
                Merek
              </label>
              <select
                id="filter-brand"
                value={brand}
                onChange={(e) => {
                  setBrand(e.target.value as BrandFilter)
                  setSeries('Semua')
                }}
                className="h-11 w-full rounded-xl border border-[#DFD3C3] bg-white px-3 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                <option value="Semua">Semua Merek</option>
                {ALL_BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="filter-condition" className="mb-1 block text-[11px] font-medium text-[#8B7B6D]">
                Kondisi
              </label>
              <select
                id="filter-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as ConditionFilter)}
                className="h-11 w-full rounded-xl border border-[#DFD3C3] bg-white px-3 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                <option value="Semua">Baru &amp; Bekas</option>
                <option value="Baru Segel">Baru Segel (BNIB)</option>
                <option value="Bekas Terkurasi">Bekas Terkurasi</option>
              </select>
            </div>

            <div>
              <label htmlFor="filter-region" className="mb-1 block text-[11px] font-medium text-[#8B7B6D]">
                Status Garansi
              </label>
              <select
                id="filter-region"
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionFilter)}
                className="h-11 w-full rounded-xl border border-[#DFD3C3] bg-white px-3 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                <option value="Semua">Semua Status</option>
                <option value="Ex-iBox">Ex-iBox / Resmi</option>
                <option value="Ex-Inter All Op">Ex-Inter All Op</option>
                <option value="Resmi SEIN">Resmi SEIN</option>
                <option value="Resmi ID">Resmi ID</option>
              </select>
            </div>

            <div>
              <label htmlFor="budget-hp" className="mb-1 block text-[11px] font-medium text-[#8B7B6D]">
                Rentang Harga
              </label>
              <select
                id="budget-hp"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as PriceRangeFilter)}
                className="h-11 w-full rounded-xl border border-[#DFD3C3] bg-white px-3 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                {PRICE_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sort-hp" className="mb-1 block text-[11px] font-medium text-[#8B7B6D]">
                Urutkan
              </label>
              <select
                id="sort-hp"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-11 w-full rounded-xl border border-[#DFD3C3] bg-white px-3 text-sm font-medium text-[#2C221B] focus:border-[#8E6E46] focus:outline-none"
              >
                <option value="terbaru">Paling Populer</option>
                <option value="termurah">Harga Termurah</option>
                <option value="termahal">Harga Tertinggi</option>
              </select>
            </div>
          </div>

          {hasActiveFilter && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE8DE] pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5 text-[#625448]">
                <span>Filter aktif:</span>
                {deviceType !== 'Semua' && (
                  <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-medium text-[#725534]">
                    {deviceType}
                  </span>
                )}
                {brand !== 'Semua' && (
                  <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-medium text-[#725534]">
                    {brand}
                  </span>
                )}
                {condition !== 'Semua' && (
                  <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-medium text-[#725534]">
                    {condition}
                  </span>
                )}
                {region !== 'Semua' && (
                  <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-medium text-[#725534]">
                    {region}
                  </span>
                )}
                {series !== 'Semua' && (
                  <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-medium text-[#725534]">
                    {series}
                  </span>
                )}
                {priceRange !== 'semua' && (
                  <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-medium text-[#725534]">
                    {PRICE_RANGE_OPTIONS.find((p) => p.id === priceRange)?.label}
                  </span>
                )}
                {activeQuery.trim().length > 0 && (
                  <span className="rounded-md bg-[#F4ECE1] px-2.5 py-1 font-medium text-[#725534]">
                    &ldquo;{activeQuery.trim()}&rdquo;
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#725534] hover:text-[#2C221B]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset filter</span>
              </button>
            </div>
          )}
        </div>

        {/* True 4-State Fluid Reflow Grid: 1 col (phone) -> 2 col (tablet) -> 3 col (1024px) -> 4 col (1280px+) */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-[#EAE0D5] bg-[#FFFDF9] px-6 py-14 text-center">
            <p className="text-lg font-semibold text-[#2C221B]">
              {brand !== 'Semua'
                ? `Stok ${brand} tersedia by request / titip cari`
                : 'Unit HP tidak ditemukan'}
            </p>
            <p className="mt-1.5 max-w-md text-sm text-[#625448]">
              {brand !== 'Semua'
                ? `Unit ready merek ${brand} saat ini sedang kosong di etalase. Kamu bisa langsung titip cari, tukar tambah, atau tanya stok masuk terbaru via WhatsApp.`
                : 'Coba hapus kata pencarian atau reset filter untuk melihat seluruh stok ready.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {brand !== 'Semua' && (
                <a
                  href={buildWhatsAppUrl(
                    `Halo ${STORE_NAME}, saya mau tanya stok masuk atau request unit merek ${brand} (atau jual/servis HP ${brand}). Apakah ada info unit ready?`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mj-btn-primary gap-2 px-6 text-sm"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Request Stok {brand} via WA</span>
                </a>
              )}
              <button
                type="button"
                onClick={resetAllFilters}
                className={
                  brand !== 'Semua'
                    ? 'inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#DFD3C3] bg-white px-6 text-sm font-medium text-[#2C221B] hover:border-[#8E6E46]'
                    : 'mj-btn-primary gap-2 px-6 text-sm'
                }
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Lihat Semua Stok</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((unit) => (
              <UnitCard
                key={unit.id}
                product={unit}
                onInspect={onInspectUnit}
                saved={wishlist.includes(unit.id)}
                onToggleSave={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

interface UnitDetailModalProps {
  unit: PhoneProduct | null
  onClose: () => void
  onOrderUnit?: (unit: PhoneProduct) => void
}

export const UnitDetailModal: React.FC<UnitDetailModalProps> = ({
  unit,
  onClose,
  onOrderUnit,
}) => {
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0)
  const [copiedCode, setCopiedCode] = useState(false)

  const handleCopyCode = (code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {})
      setCopiedCode(true)
      window.setTimeout(() => setCopiedCode(false), 1800)
    }
  }

  const buildUnitWaUrl = (u: PhoneProduct) =>
    buildWhatsAppUrl(
      `Halo ${STORE_NAME}, saya tertarik dengan unit ini:\n` +
        `• Kode Unit: ${u.code}\n` +
        `• Model: ${u.model} ${u.storage} (${u.color})\n` +
        `• Status: ${u.regionStatus} · BH ${u.batteryHealth}%\n` +
        `• Harga: ${formatRupiah(u.price)}\n\n` +
        `Apakah unit ini masih ready? Boleh tanya/nego atau jadwal COD?`,
    )

  const activePhotoOverride =
    unit?.galleryImages && unit.galleryImages[activeGalleryIdx]
      ? { ...unit, imageUrl: unit.galleryImages[activeGalleryIdx] }
      : unit

  return (
    <AnimatePresence>
      {unit && activePhotoOverride && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unit-detail-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-[#FFFDF9] shadow-xl sm:rounded-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EFE8DE] bg-[#FFFDF9] px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#725534] tabular-nums">
                    {unit.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(unit.code)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded-full bg-[#F3ECE2] px-2.5 text-xs text-[#625448] hover:text-[#2C221B]"
                  >
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{copiedCode ? 'Tersalin' : 'Salin kode'}</span>
                  </button>
                </div>
                <h3 id="unit-detail-title" className="mt-0.5 text-lg font-semibold text-[#2C221B]">
                  {unit.model} {unit.storage}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail unit"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#EAE0D5] text-[#625448] hover:bg-[#F3ECE2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              <div className="overflow-hidden rounded-xl border border-[#EAE0D5]">
                <PhoneVisual product={activePhotoOverride} />
                <div className="flex items-center justify-between border-t border-[#EFE8DE] bg-[#FAF7F2] px-4 py-2.5 text-xs text-[#625448]">
                  <span className="font-medium text-[#2C221B]">
                    {unit.galleryLabels[activeGalleryIdx] ?? unit.galleryLabels[0]}
                  </span>
                  <span className="tabular-nums">
                    {Math.min(activeGalleryIdx + 1, unit.galleryLabels.length)} /{' '}
                    {unit.galleryLabels.length}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {unit.galleryLabels.map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setActiveGalleryIdx(idx)}
                    className={`min-h-[42px] truncate rounded-lg border px-3 text-left text-xs transition-colors ${
                      activeGalleryIdx === idx
                        ? 'border-[#8E6E46] bg-[#F4ECE1] font-semibold text-[#725534]'
                        : 'border-[#EAE0D5] bg-white font-normal text-[#625448] hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  ['Status Unit', unit.regionStatus],
                  ['Battery Health', `${unit.batteryHealth}%`],
                  ['Kelengkapan', unit.completeness],
                  ['Grade & Fisik', `${unit.grade} · ${unit.conditionScore}`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-[#FAF7F2] p-3.5">
                    <p className="text-xs text-[#625448]">{k}</p>
                    <p className="mt-1 text-sm font-semibold text-[#2C221B] tabular-nums">{v}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-[#EAE0D5] bg-white p-4 sm:p-5">
                <p className="text-sm font-semibold text-[#2C221B]">Catatan Kondisi &amp; Inspeksi</p>
                <ul className="mt-3 space-y-2.5 text-sm text-[#2C221B]/85">
                  {unit.honestNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#8E6E46]"
                        aria-hidden="true"
                      />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center gap-2 border-t border-[#EFE8DE] pt-3.5 text-sm font-medium text-[#725534]">
                  <ShieldCheck className="h-4 w-4 text-[#8E6E46]" aria-hidden="true" />
                  <span>{unit.warrantyLabel}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-[#EFE8DE] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs text-[#625448]">Harga Unit</p>
                  <p className="text-2xl font-bold text-[#2C221B] tabular-nums">
                    {formatRupiah(unit.price)}
                  </p>
                </div>
                {onOrderUnit ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose()
                      onOrderUnit(unit)
                    }}
                    className="mj-btn-primary h-12 gap-2 px-7 text-sm sm:text-base"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Pesan / Tanya Unit Ini</span>
                  </button>
                ) : (
                  <a
                    href={buildUnitWaUrl(unit)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mj-btn-primary h-12 gap-2 px-7 text-sm sm:text-base"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Tanya / Nego via WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
