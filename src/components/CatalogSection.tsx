'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  MessageCircle,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react'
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
  onAddToCart?: (unit: PhoneProduct) => void
  wishlist: string[]
  onToggleWishlist: (id: string) => void
}

const PRICE_RANGE_OPTIONS: Array<{ id: PriceRangeFilter; label: string }> = [
  { id: 'semua', label: 'Semua Harga' },
  { id: 'under5', label: 'Di bawah Rp 5 Juta' },
  { id: '5to10', label: 'Rp 5 - 10 Juta' },
  { id: 'over10', label: 'Di atas Rp 10 Juta' },
]

const CATEGORY_TABS: Array<{ id: DeviceFilter; label: string }> = [
  { id: 'Semua', label: 'Semua' },
  ...DEVICE_CATEGORIES.map((cat) => ({ id: cat as DeviceFilter, label: cat })),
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
  onOrderUnit,
  onAddToCart,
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
  const [filtersOpen, setFiltersOpen] = useState(false)

  const secondaryFilterCount =
    (brand !== 'Semua' ? 1 : 0) +
    (condition !== 'Semua' ? 1 : 0) +
    (region !== 'Semua' ? 1 : 0) +
    (priceRange !== 'semua' ? 1 : 0)

  const hasActiveFilter =
    deviceType !== 'Semua' ||
    secondaryFilterCount > 0 ||
    series !== 'Semua' ||
    activeQuery.trim().length > 0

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
    <section id="stok-hp" className="bg-[#FAF7F2] pb-16 pt-8 sm:pb-24 sm:pt-16">
      <div className="mj-container">
        {/* Editorial Minimal Header */}
        <div className="flex flex-col items-start justify-between gap-2.5 pb-6 sm:gap-4 sm:pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#725534]">
              Etalase Beli
            </p>
            <h1 className="font-editorial mt-2 text-[clamp(1.85rem,4vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#2C221B] sm:mt-2.5">
              Unit ready pilihan.
            </h1>
          </div>
          <div className="flex items-center gap-5 text-xs text-[#625448] sm:gap-6 sm:text-sm">
            <span className="tabular-nums">
              {filtered.length} dari {PHONE_PRODUCTS.length} unit
            </span>
            <Link
              href="/jual-hp"
              className="font-medium text-[#2C221B] underline decoration-[#B9A489] underline-offset-[5px] hover:text-[#725534]"
            >
              Jual unit lama
            </Link>
          </div>
        </div>

        {/* Minimal Single-Line Category Tabs + Search + Filter Trigger */}
        <div className="border-y border-[#E2D8CA]">
          <div className="flex flex-col gap-3 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:py-0">
            <div
              role="tablist"
              aria-label="Kategori perangkat"
              className="no-scrollbar flex gap-6 overflow-x-auto"
            >
              {CATEGORY_TABS.map((tab) => {
                const isActive = deviceType === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setDeviceType(tab.id)
                      setSeries('Semua')
                    }}
                    className={`relative min-h-[48px] shrink-0 whitespace-nowrap text-sm transition-colors ${
                      isActive
                        ? 'font-medium text-[#2C221B]'
                        : 'font-light text-[#625448] hover:text-[#2C221B]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#2C221B]"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pb-2 lg:shrink-0 lg:pb-0">
              <div className="relative min-w-0 flex-1 sm:w-52 sm:flex-none">
                <label htmlFor="catalog-search" className="sr-only">
                  Cari unit di katalog
                </label>
                <Search
                  className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625448]"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search"
                  type="search"
                  value={activeQuery}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari model..."
                  className="h-10 w-full bg-transparent pl-6 pr-6 text-sm text-[#2C221B] placeholder-[#625448]/75 focus:border-b focus:border-[#725534]"
                />
                {activeQuery.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#625448] hover:text-[#2C221B]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>

              <label htmlFor="sort-hp" className="sr-only">
                Urutkan produk
              </label>
              <select
                id="sort-hp"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 bg-transparent pr-1 text-sm font-medium text-[#2C221B]"
              >
                <option value="terbaru">Terpopuler</option>
                <option value="termurah">Termurah</option>
                <option value="termahal">Tertinggi</option>
              </select>

              <button
                type="button"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen((v) => !v)}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#C9B49A] px-4 text-xs font-medium text-[#2C221B] transition-colors hover:border-[#2C221B]"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Filter{secondaryFilterCount > 0 ? ` (${secondaryFilterCount})` : ''}
                </span>
              </button>
            </div>
          </div>

          {/* Expandable Minimal Filter Drawer */}
          <AnimatePresence initial={false}>
            {filtersOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 gap-4 border-t border-[#E6DDD0] py-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label
                      htmlFor="filter-brand"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                    >
                      Merek
                    </label>
                    <select
                      id="filter-brand"
                      value={brand}
                      onChange={(e) => {
                        setBrand(e.target.value as BrandFilter)
                        setSeries('Semua')
                      }}
                      className="mt-1.5 h-10 w-full border-b border-[#C9B49A] bg-transparent text-sm text-[#2C221B]"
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
                    <label
                      htmlFor="filter-condition"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                    >
                      Kondisi
                    </label>
                    <select
                      id="filter-condition"
                      value={condition}
                      onChange={(e) => setCondition(e.target.value as ConditionFilter)}
                      className="mt-1.5 h-10 w-full border-b border-[#C9B49A] bg-transparent text-sm text-[#2C221B]"
                    >
                      <option value="Semua">Baru &amp; Bekas</option>
                      <option value="Baru Segel">Baru Segel (BNIB)</option>
                      <option value="Bekas Terkurasi">Bekas Terkurasi</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="filter-region"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                    >
                      Garansi / Region
                    </label>
                    <select
                      id="filter-region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value as RegionFilter)}
                      className="mt-1.5 h-10 w-full border-b border-[#C9B49A] bg-transparent text-sm text-[#2C221B]"
                    >
                      <option value="Semua">Semua Status</option>
                      <option value="Ex-iBox">Ex-iBox</option>
                      <option value="Ex-Inter All Op">Ex-Inter All Op</option>
                      <option value="Resmi SEIN">Resmi SEIN</option>
                      <option value="Resmi ID">Resmi ID</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="budget-hp"
                      className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                    >
                      Rentang Harga
                    </label>
                    <select
                      id="budget-hp"
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value as PriceRangeFilter)}
                      className="mt-1.5 h-10 w-full border-b border-[#C9B49A] bg-transparent text-sm text-[#2C221B]"
                    >
                      {PRICE_RANGE_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Active Filter Line */}
        {hasActiveFilter && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#625448]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>Aktif:</span>
              {deviceType !== 'Semua' && <span className="font-medium text-[#2C221B]">{deviceType}</span>}
              {brand !== 'Semua' && <span className="font-medium text-[#2C221B]">{brand}</span>}
              {condition !== 'Semua' && <span className="font-medium text-[#2C221B]">{condition}</span>}
              {region !== 'Semua' && <span className="font-medium text-[#2C221B]">{region}</span>}
              {series !== 'Semua' && <span className="font-medium text-[#2C221B]">{series}</span>}
              {priceRange !== 'semua' && (
                <span className="font-medium text-[#2C221B]">
                  {PRICE_RANGE_OPTIONS.find((p) => p.id === priceRange)?.label}
                </span>
              )}
              {activeQuery.trim().length > 0 && (
                <span className="font-medium text-[#2C221B]">&ldquo;{activeQuery.trim()}&rdquo;</span>
              )}
            </div>
            <button
              type="button"
              onClick={resetAllFilters}
              className="font-medium text-[#725534] underline decoration-[#C9B49A] underline-offset-4 hover:text-[#2C221B]"
            >
              Reset
            </button>
          </div>
        )}

        {/* Gallery Grid or Clean Empty State */}
        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-editorial text-2xl font-medium text-[#2C221B] sm:text-3xl">
              {brand !== 'Semua'
                ? `Stok ${brand} sedang kosong.`
                : 'Tidak ada unit yang cocok.'}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm font-light text-[#5A4C41]">
              Coba ubah filter atau tanyakan stok masuk terbaru langsung ke admin.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-6">
              {brand !== 'Semua' && (
                <a
                  href={buildWhatsAppUrl(
                    `Halo ${STORE_NAME}, saya mau tanya stok masuk atau request unit merek ${brand}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#2C221B] px-6 text-sm font-medium text-[#FAF7F2]"
                >
                  Request {brand} via WA
                </a>
              )}
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[#2C221B] underline decoration-[#B9A489] underline-offset-[6px] hover:text-[#725534]"
              >
                Lihat semua stok
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-2 gap-x-3.5 gap-y-7 sm:mt-10 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((unit) => (
              <UnitCard
                key={unit.id}
                product={unit}
                onInspect={onInspectUnit}
                onOrder={onOrderUnit}
                onAddToCart={onAddToCart}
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
  onAddToCart?: (unit: PhoneProduct) => void
}

export const UnitDetailModal: React.FC<UnitDetailModalProps> = ({
  unit,
  onClose,
  onOrderUnit,
  onAddToCart,
}) => {
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0)

  useEffect(() => {
    setActiveGalleryIdx(0)
  }, [unit])

  useEffect(() => {
    if (!unit) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [unit, onClose])

  const buildUnitWaUrl = (u: PhoneProduct) =>
    buildWhatsAppUrl(
      `Halo ${STORE_NAME}, saya tertarik dengan unit ${u.code}: ${u.model} ${u.storage} (${u.color}) - ${formatRupiah(u.price)}.`,
    )

  const gallery = unit?.galleryImages && unit.galleryImages.length > 0 ? unit.galleryImages : []
  const displayImage = gallery[activeGalleryIdx] ?? unit?.imageUrl

  return (
    <AnimatePresence>
      {unit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unit-detail-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#211914]/55 p-0 sm:items-center sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-[#FFFDF9] pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:pb-0"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6DDD0] bg-[#FFFDF9] px-6 py-4">
              <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#725534]">
                {unit.condition === 'Baru Segel' ? 'Baru Segel' : unit.regionStatus}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail unit"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#5A4C41] transition-colors hover:bg-[#F4ECE1] hover:text-[#2C221B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 p-4 sm:gap-8 sm:p-8 md:grid-cols-12">
              {/* Photo Stage */}
              <div className="md:col-span-5">
                <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[#F4ECE1] p-4 sm:aspect-square sm:p-6">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={`${unit.model} ${unit.color}`}
                      width={360}
                      height={360}
                      className="max-h-full w-auto object-contain mix-blend-multiply"
                    />
                  ) : (
                    <span className="text-sm text-[#625448]">{unit.model}</span>
                  )}
                </div>

                {gallery.length > 1 && (
                  <div className="mt-3 flex gap-2 overflow-x-auto">
                    {gallery.map((imgUrl, idx) => (
                      <button
                        key={imgUrl}
                        type="button"
                        onClick={() => setActiveGalleryIdx(idx)}
                        aria-label={`Foto ${idx + 1}`}
                        className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border p-1 ${
                          activeGalleryIdx === idx ? 'border-[#2C221B]' : 'border-[#E6DDD0]'
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt=""
                          width={48}
                          height={48}
                          className="h-full w-full object-contain mix-blend-multiply"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Clean Typographic Specs */}
              <div className="flex flex-col md:col-span-7">
                <h2
                  id="unit-detail-title"
                  className="font-editorial text-2xl font-semibold leading-tight text-[#2C221B] sm:text-[28px]"
                >
                  {unit.model}
                </h2>
                <p className="mt-1.5 text-sm font-light text-[#625448]">
                  {unit.storage} · {unit.color}
                </p>

                <p className="mt-5 text-2xl font-semibold tracking-tight text-[#2C221B] tabular-nums">
                  {formatRupiah(unit.price)}
                </p>

                <dl className="mt-6 divide-y divide-[#E6DDD0] border-y border-[#E6DDD0] text-sm">
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-light text-[#625448]">Kondisi</dt>
                    <dd className="font-medium text-[#2C221B]">
                      {unit.grade} · {unit.conditionScore}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-light text-[#625448]">Battery Health</dt>
                    <dd className="font-medium text-[#2C221B] tabular-nums">
                      {unit.batteryHealth}%
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-light text-[#625448]">Kelengkapan</dt>
                    <dd className="font-medium text-[#2C221B]">{unit.completeness}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5">
                    <dt className="font-light text-[#625448]">Garansi</dt>
                    <dd className="text-right font-medium text-[#2C221B]">{unit.warrantyLabel}</dd>
                  </div>
                </dl>

                {unit.honestNotes.length > 0 && (
                  <ul className="mt-5 space-y-2 text-xs font-light leading-relaxed text-[#5A4C41]">
                    {unit.honestNotes.map((note) => (
                      <li key={note} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#725534]"
                          aria-hidden="true"
                        />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  {onAddToCart && unit.stockStatus === 'Ready' ? (
                    <button
                      type="button"
                      onClick={() => {
                        onAddToCart(unit)
                        onClose()
                      }}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#2C221B] px-6 text-sm font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E26]"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>Masukkan Keranjang</span>
                    </button>
                  ) : onOrderUnit ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose()
                        onOrderUnit(unit)
                      }}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#2C221B] px-6 text-sm font-medium text-[#FAF7F2]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Pesan Unit Ini</span>
                    </button>
                  ) : null}

                  <a
                    href={buildUnitWaUrl(unit)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#C9B49A] px-5 text-sm font-medium text-[#2C221B] transition-colors hover:border-[#2C221B]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#725534]" aria-hidden="true" />
                    <span>Tanya via WA</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
