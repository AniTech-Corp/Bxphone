'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  ChevronRight,
  LayoutGrid,
  List,
  Loader2,
  MapPin,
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
  type UnitConditionType,
  type UnitRegionStatus,
} from '@/data/products'
import { JABODETABEK_AREAS } from '@/data/services'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'
import { normalizeIndonesianPhone, sendLeadToJarvis } from '@/lib/jarvis-client'
import { useShop } from './ShopContext'

type DeviceFilter = 'Semua' | DeviceCategory
type BrandFilter = 'Semua' | PhoneBrand
type ConditionFilter = 'Semua' | UnitConditionType
type RegionFilter = 'Semua' | UnitRegionStatus
type SortOption = 'populer' | 'termurah' | 'termahal' | 'az' | 'za'
type ViewMode = 'grid' | 'list'

const CATEGORY_TABS: Array<{ id: DeviceFilter; label: string }> = [
  { id: 'Semua', label: 'Semua' },
  ...DEVICE_CATEGORIES.map((cat) => ({ id: cat as DeviceFilter, label: cat })),
]

function shortCompleteness(val: PhoneProduct['completeness']): string {
  if (val === 'Unit Only (Batangan)') return 'Unit Only'
  return val
}

const OLD_CONDITION_OPTIONS = [
  {
    id: 'like-new',
    label: 'Like New / Mulus sekali',
    desc: 'Tidak ada dent, layar bersih, semua sensor normal.',
  },
  {
    id: 'mulus',
    label: 'Mulus pemakaian wajar',
    desc: 'Baret tipis halus normal, fungsi 100% aman.',
  },
  {
    id: 'minus',
    label: 'Ada minus / retak',
    desc: 'Baterai servis, kaca retak, atau fungsi tertentu bermasalah.',
  },
]

export const TukarTambahClient: React.FC = () => {
  const { addToCart } = useShop()

  const readyUnits = useMemo(
    () => PHONE_PRODUCTS.filter((p) => p.stockStatus === 'Ready'),
    [],
  )

  const [deviceType, setDeviceType] = useState<DeviceFilter>('Semua')
  const [brand, setBrand] = useState<BrandFilter>('Semua')
  const [condition, setCondition] = useState<ConditionFilter>('Semua')
  const [region, setRegion] = useState<RegionFilter>('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('populer')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [selectedTarget, setSelectedTarget] = useState<PhoneProduct | null>(null)

  const secondaryFilterCount =
    (brand !== 'Semua' ? 1 : 0) +
    (condition !== 'Semua' ? 1 : 0) +
    (region !== 'Semua' ? 1 : 0)

  const hasActiveFilter =
    deviceType !== 'Semua' || secondaryFilterCount > 0 || searchQuery.trim().length > 0

  const resetFilters = () => {
    setDeviceType('Semua')
    setBrand('Semua')
    setCondition('Semua')
    setRegion('Semua')
    setSearchQuery('')
  }

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = readyUnits.filter((u) => {
      const unitCond: UnitConditionType = u.condition ?? 'Bekas Terkurasi'
      if (deviceType !== 'Semua' && u.deviceType !== deviceType) return false
      if (brand !== 'Semua' && u.brand !== brand) return false
      if (condition !== 'Semua' && unitCond !== condition) return false
      if (region !== 'Semua' && u.regionStatus !== region) return false
      if (q) {
        const hay =
          `${u.code} ${u.model} ${u.brand} ${u.storage} ${u.color} ${u.regionStatus}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'termurah') return a.price - b.price
      if (sortBy === 'termahal') return b.price - a.price
      if (sortBy === 'az') return a.model.localeCompare(b.model)
      if (sortBy === 'za') return b.model.localeCompare(a.model)
      return (a.popularRank ?? 99) - (b.popularRank ?? 99)
    })
  }, [readyUnits, deviceType, brand, condition, region, searchQuery, sortBy])

  return (
    <>
      <section className="bg-[#FAF7F2] pb-16 pt-8 sm:pb-24 sm:pt-16">
        <div className="mj-container">
          {/* Clean Editorial Header */}
          <div className="flex flex-col items-start justify-between gap-4 pb-6 sm:pb-9 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#725534]">
                Tukar Tambah Online
              </p>
              <h1 className="font-editorial mt-2 text-[clamp(1.85rem,4vw,3.1rem)] font-semibold leading-[1.1] tracking-[-0.03em] text-[#2C221B] sm:mt-2.5">
                Pilih unit untuk tukar tambah.
              </h1>
              <p className="mt-2.5 max-w-lg text-[14px] leading-[1.6] text-[#5A4C41] sm:text-[15px]">
                Pilih perangkat pengganti terlebih dahulu, lalu masukkan kode pos dan kondisi
                gadget lama kamu untuk cek potongan harga.
              </p>
            </div>

            <div className="flex items-center gap-5 text-xs text-[#625448] sm:text-sm">
              <span className="tabular-nums">{filtered.length} unit tersedia</span>
              <Link
                href="/jual-hp"
                className="font-medium text-[#2C221B] underline decoration-[#B9A489] underline-offset-[5px] hover:text-[#725534]"
              >
                Jual tanpa tukar
              </Link>
            </div>
          </div>

          {/* 3-Step Subtle Guide Line */}
          <ol className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#5A4C41] sm:mb-8">
            <li className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#725534]">01</span>
              <span>Pilih unit incaran</span>
            </li>
            <ChevronRight className="hidden h-3.5 w-3.5 text-[#C9B49A] sm:inline" aria-hidden="true" />
            <li className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#725534]">02</span>
              <span>Isi kode pos &amp; kondisi gadget lama</span>
            </li>
            <ChevronRight className="hidden h-3.5 w-3.5 text-[#C9B49A] sm:inline" aria-hidden="true" />
            <li className="flex items-center gap-2">
              <span className="font-mono font-semibold text-[#725534]">03</span>
              <span>Terima estimasi &amp; jadwal COD</span>
            </li>
          </ol>

          {/* Minimal Toolbar: Tabs + Search + Sort + Grid/List + Filter */}
          <div className="border-y border-[#E2D8CA]">
            <div className="flex flex-col gap-3 py-2 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:py-0">
              <div
                role="tablist"
                aria-label="Kategori tukar tambah"
                className="no-scrollbar flex gap-5 overflow-x-auto sm:gap-6"
              >
                {CATEGORY_TABS.map((tab) => {
                  const isActive = deviceType === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setDeviceType(tab.id)}
                      className={`relative min-h-[46px] shrink-0 whitespace-nowrap text-sm transition-colors ${
                        isActive
                          ? 'font-semibold text-[#2C221B]'
                          : 'font-normal text-[#625448] hover:text-[#2C221B]'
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

              <div className="flex flex-wrap items-center gap-2.5 pb-2 sm:gap-3 lg:shrink-0 lg:pb-0">
                <div className="relative min-w-0 flex-1 sm:w-48 sm:flex-none">
                  <label htmlFor="tt-search" className="sr-only">
                    Cari unit tukar tambah
                  </label>
                  <Search
                    className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625448]"
                    aria-hidden="true"
                  />
                  <input
                    id="tt-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari model..."
                    className="h-10 w-full bg-transparent pl-6 pr-5 text-sm text-[#2C221B] placeholder-[#625448]/75 focus:border-b focus:border-[#725534]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-0 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#625448]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <label htmlFor="tt-sort" className="sr-only">
                  Urutkan produk
                </label>
                <select
                  id="tt-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-10 bg-transparent pr-1 text-xs font-medium text-[#2C221B] sm:text-sm"
                >
                  <option value="populer">Unggulan</option>
                  <option value="termurah">Harga: rendah ke tinggi</option>
                  <option value="termahal">Harga: tinggi ke rendah</option>
                  <option value="az">Abjad: A - Z</option>
                  <option value="za">Abjad: Z - A</option>
                </select>

                {/* Grid / List View Switcher */}
                <div
                  role="group"
                  aria-label="Tampilan daftar produk"
                  className="hidden items-center gap-0.5 border-l border-[#E2D8CA] pl-2.5 sm:flex"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                    aria-label="Tampilan grid"
                    className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-[#2C221B] text-[#FAF7F2]'
                        : 'text-[#625448] hover:text-[#2C221B]'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-pressed={viewMode === 'list'}
                    aria-label="Tampilan daftar"
                    className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                      viewMode === 'list'
                        ? 'bg-[#2C221B] text-[#FAF7F2]'
                        : 'text-[#625448] hover:text-[#2C221B]'
                    }`}
                  >
                    <List className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((v) => !v)}
                  className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#C9B49A] px-3.5 text-xs font-medium text-[#2C221B] transition-colors hover:border-[#2C221B]"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Filter{secondaryFilterCount > 0 ? ` (${secondaryFilterCount})` : ''}</span>
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {filtersOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 gap-4 border-t border-[#E6DDD0] py-5 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="tt-brand"
                        className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                      >
                        Merek
                      </label>
                      <select
                        id="tt-brand"
                        value={brand}
                        onChange={(e) => setBrand(e.target.value as BrandFilter)}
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
                        htmlFor="tt-condition"
                        className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                      >
                        Kondisi Unit Tujuan
                      </label>
                      <select
                        id="tt-condition"
                        value={condition}
                        onChange={(e) => setCondition(e.target.value as ConditionFilter)}
                        className="mt-1.5 h-10 w-full border-b border-[#C9B49A] bg-transparent text-sm text-[#2C221B]"
                      >
                        <option value="Semua">Baru &amp; Bekas</option>
                        <option value="Baru Segel">Baru Segel</option>
                        <option value="Bekas Terkurasi">Bekas Terkurasi</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="tt-region"
                        className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                      >
                        Garansi / Region
                      </label>
                      <select
                        id="tt-region"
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
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {hasActiveFilter && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#625448]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span>Aktif:</span>
                {deviceType !== 'Semua' && <span className="font-medium text-[#2C221B]">{deviceType}</span>}
                {brand !== 'Semua' && <span className="font-medium text-[#2C221B]">{brand}</span>}
                {condition !== 'Semua' && <span className="font-medium text-[#2C221B]">{condition}</span>}
                {region !== 'Semua' && <span className="font-medium text-[#2C221B]">{region}</span>}
                {searchQuery.trim() && (
                  <span className="font-medium text-[#2C221B]">&ldquo;{searchQuery.trim()}&rdquo;</span>
                )}
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="font-medium text-[#725534] underline decoration-[#C9B49A] underline-offset-4 hover:text-[#2C221B]"
              >
                Reset
              </button>
            </div>
          )}

          {/* Catalog Results */}
          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-editorial text-2xl font-semibold text-[#2C221B]">
                Unit yang dicari tidak ditemukan.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5A4C41]">
                Ubah filter atau tanyakan stok yang kamu incar langsung ke admin.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#2C221B] px-6 text-sm font-medium text-[#FAF7F2]"
              >
                Reset Filter
              </button>
            </div>
          ) : viewMode === 'list' ? (
            <div className="mt-6 divide-y divide-[#E2D8CA] border-b border-[#E2D8CA]">
              {filtered.map((unit) => {
                const statusLabel =
                  unit.condition === 'Baru Segel' ? 'Baru Segel' : unit.regionStatus
                return (
                  <article
                    key={unit.id}
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F4ECE1] p-2">
                        {unit.imageUrl ? (
                          <img
                            src={unit.imageUrl}
                            alt={unit.model}
                            width={68}
                            height={68}
                            loading="lazy"
                            className="h-full w-full object-contain mix-blend-multiply"
                          />
                        ) : (
                          <span className="font-mono text-[10px] text-[#625448]">{unit.code}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#725534]">
                          {statusLabel}
                        </p>
                        <h2 className="truncate text-[16px] font-medium text-[#2C221B]">
                          {unit.model}
                        </h2>
                        <p className="mt-0.5 text-xs text-[#625448] tabular-nums">
                          {unit.storage} · {unit.color} · BH {unit.batteryHealth}% ·{' '}
                          {shortCompleteness(unit.completeness)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 sm:justify-end">
                      <p className="text-base font-semibold text-[#2C221B] tabular-nums">
                        {formatRupiah(unit.price)}
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedTarget(unit)}
                          className="inline-flex min-h-[42px] items-center justify-center rounded-full bg-[#2C221B] px-5 text-xs font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E26]"
                        >
                          Mulai Tukar Tambah
                        </button>
                        <button
                          type="button"
                          onClick={() => addToCart(unit)}
                          aria-label={`Beli ${unit.model} tanpa tukar tambah`}
                          title="Beli tanpa tukar tambah"
                          className="flex h-[42px] w-[42px] items-center justify-center rounded-full border border-[#C9B49A] text-[#2C221B] transition-colors hover:border-[#2C221B]"
                        >
                          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          ) : (
            <div className="mt-7 grid grid-cols-2 gap-x-3.5 gap-y-7 sm:mt-10 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((unit) => {
                const statusLabel =
                  unit.condition === 'Baru Segel' ? 'Baru Segel' : unit.regionStatus
                return (
                  <article key={unit.id} className="group flex h-full min-w-0 flex-col">
                    <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-[#F4ECE1]/70 p-3.5 transition-colors group-hover:bg-[#F4ECE1] sm:aspect-[4/4.2] sm:p-6">
                      <button
                        type="button"
                        onClick={() => setSelectedTarget(unit)}
                        aria-label={`Mulai tukar tambah ke ${unit.model} ${unit.storage}`}
                        className="flex h-full w-full items-center justify-center"
                      >
                        {unit.imageUrl ? (
                          <img
                            src={unit.imageUrl}
                            alt={`${unit.model} ${unit.storage} ${unit.color}`}
                            loading="lazy"
                            className="max-h-full w-auto object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <span className="text-xs text-[#625448]">{unit.model}</span>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col pt-3 sm:pt-4">
                      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#725534] sm:text-[11px]">
                        {statusLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedTarget(unit)}
                        className="mt-1 block text-left"
                      >
                        <h2 className="line-clamp-1 text-[13.5px] font-medium leading-snug text-[#2C221B] group-hover:text-[#725534] sm:text-[15px]">
                          {unit.model}
                        </h2>
                        <p className="mt-0.5 truncate text-[11px] text-[#625448] tabular-nums sm:text-xs">
                          {unit.storage} · {unit.color}
                          <span className="hidden sm:inline"> · BH {unit.batteryHealth}%</span>
                        </p>
                      </button>

                      <div className="mt-auto pt-2.5 sm:pt-3">
                        <p className="text-[14.5px] font-semibold tracking-tight text-[#2C221B] tabular-nums sm:text-[16px]">
                          {formatRupiah(unit.price)}
                        </p>

                        <div className="mt-2.5 flex items-center gap-2 sm:mt-3">
                          <button
                            type="button"
                            onClick={() => setSelectedTarget(unit)}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-full bg-[#2C221B] px-3 text-[11.5px] font-medium text-[#FAF7F2] transition-colors hover:bg-[#3A2E26] sm:min-h-[42px] sm:px-4 sm:text-xs"
                          >
                            Tukar Tambah
                          </button>
                          <button
                            type="button"
                            onClick={() => addToCart(unit)}
                            aria-label={`Beli ${unit.model} tanpa tukar tambah`}
                            title="Beli tanpa tukar tambah"
                            className="hidden h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full border border-[#C9B49A] text-[#2C221B] transition-colors hover:border-[#2C221B] sm:inline-flex"
                          >
                            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </section>

      <TradeInFlowModal
        targetUnit={selectedTarget}
        onClose={() => setSelectedTarget(null)}
        onBuyDirect={(unit) => {
          addToCart(unit)
          setSelectedTarget(null)
        }}
      />
    </>
  )
}

interface TradeInFlowModalProps {
  targetUnit: PhoneProduct | null
  onClose: () => void
  onBuyDirect: (unit: PhoneProduct) => void
}

const TradeInFlowModal: React.FC<TradeInFlowModalProps> = ({
  targetUnit,
  onClose,
  onBuyDirect,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [postalCode, setPostalCode] = useState('')
  const [area, setArea] = useState<string>(JABODETABEK_AREAS[0])
  const [handoverMethod, setHandoverMethod] = useState<'COD Jemput & Antar' | 'Datang ke Basecamp'>(
    'COD Jemput & Antar',
  )

  const [oldKind, setOldKind] = useState('Smartphone')
  const [oldModel, setOldModel] = useState('')
  const [oldStorage, setOldStorage] = useState('128 GB')
  const [oldRegion, setOldRegion] = useState('Ex-iBox')
  const [oldBh, setOldBh] = useState('')

  const [oldCondition, setOldCondition] = useState(OLD_CONDITION_OPTIONS[1].label)
  const [oldCompleteness, setOldCompleteness] = useState('Fullset Ori')
  const [oldMinus, setOldMinus] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [isUrgent, setIsUrgent] = useState(false)

  const [errorMsg, setErrorMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [doneWaUrl, setDoneWaUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!targetUnit) return
    setStep(1)
    setErrorMsg('')
    setDoneWaUrl(null)
    setSubmitting(false)
  }, [targetUnit])

  useEffect(() => {
    if (!targetUnit) return
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onEsc)
    return () => window.removeEventListener('keydown', onEsc)
  }, [targetUnit, submitting, onClose])

  const goToStep2 = () => {
    setErrorMsg('')
    setStep(2)
  }

  const goToStep3 = () => {
    if (!oldModel.trim()) {
      setErrorMsg('Isi tipe atau model perangkat lama kamu.')
      return
    }
    setErrorMsg('')
    setStep(3)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetUnit || submitting) return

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

    const msg =
      `Halo ${STORE_NAME}, saya mau Tukar Tambah Online:\n\n` +
      `Unit Tujuan:\n` +
      `${targetUnit.code} - ${targetUnit.model} ${targetUnit.storage} (${targetUnit.color}) - ${formatRupiah(targetUnit.price)}\n\n` +
      `Gadget Lama:\n` +
      `${oldKind}: ${oldModel.trim()} ${oldStorage} (${oldRegion})\n` +
      `Kondisi: ${oldCondition}\n` +
      `Kelengkapan: ${oldCompleteness}\n` +
      `BH / Cycle: ${oldBh.trim() ? `${oldBh.trim()}%` : '-'}\n` +
      `Minus: ${oldMinus.trim() || 'Tidak ada'}\n\n` +
      `Lokasi & Data:\n` +
      `Nama: ${cleanName}\n` +
      `No WA: ${cleanPhone}\n` +
      `Area: ${area}${postalCode.trim() ? ` (${postalCode.trim()})` : ''}\n` +
      `Metode: ${handoverMethod}\n` +
      `Prioritas: ${isUrgent ? 'Urgent (hari ini)' : 'Reguler'}`

    const waUrl = buildWhatsAppUrl(msg)

    await sendLeadToJarvis({
      leadType: 'jual_tukar_tambah',
      customerName: cleanName,
      customerPhone: cleanPhone,
      itemTitle: `Trade-In ${oldModel.trim()} -> ${targetUnit.model} ${targetUnit.storage}`,
      itemCode: targetUnit.code,
      quantity: 1,
      unitPrice: targetUnit.price,
      totalAmount: targetUnit.price,
      isUrgent,
      notes: `${handoverMethod} | Area: ${area} ${postalCode.trim()} | Lama: ${oldStorage} ${oldRegion}, ${oldCondition}, ${oldCompleteness}, Minus: ${oldMinus.trim() || '-'}`,
    })

    setSubmitting(false)
    setDoneWaUrl(waUrl)
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <AnimatePresence>
      {targetUnit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tt-modal-title"
          onClick={() => {
            if (!submitting) onClose()
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#211914]/55 p-0 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-[#FFFDF9] pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-2xl sm:pb-0"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E6DDD0] bg-[#FFFDF9] px-5 py-4 sm:px-6">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#725534]">
                  {doneWaUrl ? 'Terkirim' : `Langkah ${step} dari 3`}
                </p>
                <h2
                  id="tt-modal-title"
                  className="mt-0.5 text-base font-semibold text-[#2C221B] sm:text-lg"
                >
                  Tukar Tambah ke {targetUnit.model}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                aria-label="Tutup form tukar tambah"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#5A4C41] hover:bg-[#F4ECE1]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {/* Target Unit Compact Strip */}
              <div className="flex items-center justify-between gap-3 rounded-xl bg-[#F4ECE1] px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[#2C221B]">
                    {targetUnit.model} {targetUnit.storage}
                  </p>
                  <p className="text-xs text-[#625448]">
                    {targetUnit.condition === 'Baru Segel'
                      ? 'Baru Segel'
                      : targetUnit.regionStatus}{' '}
                    · {targetUnit.color}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-[#2C221B] tabular-nums">
                  {formatRupiah(targetUnit.price)}
                </p>
              </div>

              {doneWaUrl ? (
                <div className="mt-6 space-y-5">
                  <div className="flex items-start gap-3">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#725534]" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-[#2C221B]">
                        Permintaan tukar tambah sudah diteruskan
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#5A4C41]">
                        Tim {STORE_NAME} akan menghitung estimasi potongan harga gadget lama kamu
                        dan mengirim konfirmasi jadwal COD lewat WhatsApp.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <a
                      href={doneWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#2C221B] px-5 text-sm font-medium text-[#FAF7F2]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Buka WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#C9B49A] px-5 text-sm font-medium text-[#2C221B]"
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6">
                  {errorMsg && (
                    <p
                      role="alert"
                      className="mb-4 rounded-lg bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#8A2424]"
                    >
                      {errorMsg}
                    </p>
                  )}

                  {step === 1 && (
                    <div className="space-y-5">
                      <div>
                        <label
                          htmlFor="tt-area"
                          className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                        >
                          Area / Kecamatan Layanan
                        </label>
                        <select
                          id="tt-area"
                          value={area}
                          onChange={(e) => setArea(e.target.value)}
                          className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                        >
                          {JABODETABEK_AREAS.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="tt-postal"
                          className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                        >
                          Kode Pos (opsional)
                        </label>
                        <div className="relative mt-1.5">
                          <MapPin
                            className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625448]"
                            aria-hidden="true"
                          />
                          <input
                            id="tt-postal"
                            type="text"
                            inputMode="numeric"
                            maxLength={5}
                            value={postalCode}
                            onChange={(e) =>
                              setPostalCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 5))
                            }
                            placeholder="Contoh: 17148"
                            className="h-11 w-full border-b border-[#B9A489] bg-transparent pl-6 text-sm text-[#2C221B] tabular-nums"
                          />
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]">
                          Metode Penyerahan
                        </p>
                        <div className="mt-2.5 flex gap-6 border-b border-[#E2D8CA]">
                          {(['COD Jemput & Antar', 'Datang ke Basecamp'] as const).map((m) => (
                            <button
                              key={m}
                              type="button"
                              aria-pressed={handoverMethod === m}
                              onClick={() => setHandoverMethod(m)}
                              className={`relative min-h-[42px] pb-2 text-sm ${
                                handoverMethod === m
                                  ? 'font-semibold text-[#2C221B]'
                                  : 'text-[#625448]'
                              }`}
                            >
                              {m}
                              {handoverMethod === m && (
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-x-0 bottom-0 h-[1.5px] bg-[#2C221B]"
                                />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:items-center sm:justify-between">
                        <button
                          type="button"
                          onClick={() => onBuyDirect(targetUnit)}
                          className="text-xs font-medium text-[#625448] underline decoration-[#C9B49A] underline-offset-4 hover:text-[#2C221B]"
                        >
                          Beli tanpa tukar tambah
                        </button>
                        <button
                          type="button"
                          onClick={goToStep2}
                          className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#2C221B] px-7 text-sm font-medium text-[#FAF7F2]"
                        >
                          Lanjut: Detail HP Lama
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="tt-old-kind"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Jenis Perangkat Lama
                          </label>
                          <select
                            id="tt-old-kind"
                            value={oldKind}
                            onChange={(e) => setOldKind(e.target.value)}
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                          >
                            <option value="Smartphone">Smartphone</option>
                            <option value="Laptop / MacBook">Laptop / MacBook</option>
                            <option value="iPad / Tablet">iPad / Tablet</option>
                            <option value="Smartwatch / Audio">Smartwatch / Audio</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="tt-old-storage"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Kapasitas / RAM
                          </label>
                          <input
                            id="tt-old-storage"
                            type="text"
                            value={oldStorage}
                            onChange={(e) => setOldStorage(e.target.value)}
                            placeholder="128 GB / 256 GB"
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="tt-old-model"
                          className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                        >
                          Merek &amp; Tipe Perangkat Lama
                        </label>
                        <input
                          id="tt-old-model"
                          type="text"
                          required
                          value={oldModel}
                          onChange={(e) => setOldModel(e.target.value)}
                          placeholder="Contoh: iPhone 12 Pro atau Samsung S22"
                          className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="tt-old-region"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Status / Garansi
                          </label>
                          <select
                            id="tt-old-region"
                            value={oldRegion}
                            onChange={(e) => setOldRegion(e.target.value)}
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                          >
                            <option value="Ex-iBox">Ex-iBox / Resmi Apple ID</option>
                            <option value="Ex-Inter All Op">Ex-Inter All Operator</option>
                            <option value="Resmi SEIN">Samsung Resmi SEIN</option>
                            <option value="Resmi ID">Resmi Indonesia Lainnya</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="tt-old-bh"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Battery Health % (opsional)
                          </label>
                          <input
                            id="tt-old-bh"
                            type="number"
                            min={0}
                            max={100}
                            value={oldBh}
                            onChange={(e) => setOldBh(e.target.value)}
                            placeholder="Contoh: 86"
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-sm font-medium text-[#5A4C41] hover:text-[#2C221B]"
                        >
                          Kembali
                        </button>
                        <button
                          type="button"
                          onClick={goToStep3}
                          className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#2C221B] px-7 text-sm font-medium text-[#FAF7F2]"
                        >
                          Lanjut: Kondisi &amp; Kontak
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-5">
                      <div>
                        <p className="mb-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]">
                          Kondisi Perangkat Lama
                        </p>
                        <div className="divide-y divide-[#E2D8CA] border-y border-[#E2D8CA]">
                          {OLD_CONDITION_OPTIONS.map((opt) => {
                            const active = oldCondition === opt.label
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setOldCondition(opt.label)}
                                className="flex w-full items-start gap-3 py-3 text-left"
                              >
                                <span
                                  aria-hidden="true"
                                  className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                    active
                                      ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                      : 'border-[#B9A489]'
                                  }`}
                                >
                                  {active && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                                </span>
                                <div>
                                  <p
                                    className={`text-sm ${
                                      active ? 'font-semibold text-[#2C221B]' : 'font-medium text-[#5A4C41]'
                                    }`}
                                  >
                                    {opt.label}
                                  </p>
                                  <p className="text-xs text-[#625448]">{opt.desc}</p>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="tt-old-comp"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Kelengkapan
                          </label>
                          <select
                            id="tt-old-comp"
                            value={oldCompleteness}
                            onChange={(e) => setOldCompleteness(e.target.value)}
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                          >
                            <option value="Fullset Ori">Fullset Ori</option>
                            <option value="Fullset OEM">Fullset OEM</option>
                            <option value="Unit Only">Unit Only (Batangan)</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="tt-old-minus"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Catatan Minus (opsional)
                          </label>
                          <input
                            id="tt-old-minus"
                            type="text"
                            value={oldMinus}
                            onChange={(e) => setOldMinus(e.target.value)}
                            placeholder="Kosongkan jika mulus"
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="tt-name"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Nama Lengkap
                          </label>
                          <input
                            id="tt-name"
                            type="text"
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            placeholder="Nama lengkap"
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="tt-phone"
                            className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#625448]"
                          >
                            Nomor WhatsApp
                          </label>
                          <input
                            id="tt-phone"
                            type="tel"
                            inputMode="tel"
                            required
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            className="mt-1.5 h-11 w-full border-b border-[#B9A489] bg-transparent text-sm text-[#2C221B] tabular-nums"
                          />
                        </div>
                      </div>

                      <label
                        htmlFor="tt-urgent"
                        className="flex min-h-[42px] items-center gap-2.5 text-sm text-[#2C221B]"
                      >
                        <input
                          id="tt-urgent"
                          type="checkbox"
                          checked={isUrgent}
                          onChange={(e) => setIsUrgent(e.target.checked)}
                          className="h-4 w-4 accent-[#2C221B]"
                        />
                        <span>Butuh tukar tambah hari ini (urgent)</span>
                      </label>

                      <div className="flex items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          disabled={submitting}
                          className="text-sm font-medium text-[#5A4C41] hover:text-[#2C221B]"
                        >
                          Kembali
                        </button>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#2C221B] px-6 text-sm font-medium text-[#FAF7F2] disabled:opacity-60"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              <span>Mengirim...</span>
                            </>
                          ) : (
                            <>
                              <MessageCircle className="h-4 w-4" aria-hidden="true" />
                              <span>Kirim Estimasi via WA</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
