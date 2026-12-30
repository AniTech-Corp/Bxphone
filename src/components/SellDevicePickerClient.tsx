'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  ArrowLeftRight,
  Banknote,
  ChevronDown,
  ChevronRight,
  Search,
  X,
} from 'lucide-react'
import {
  SELL_BRANDS,
  SELL_CATEGORY_OPTIONS,
  SELL_MODELS,
  type SellCategoryFilter,
} from '@/data/sell-devices'

const INITIAL_VISIBLE = 12
const BRAND_PREVIEW_COUNT = 12

function normalizeCategoryParam(raw: string | null): SellCategoryFilter {
  if (!raw) return 'Semua'
  const lower = raw.toLowerCase()
  if (lower.includes('smartphone') || lower === 'hp') return 'Smartphone'
  if (lower.includes('mati') || lower.includes('matot') || lower.includes('rusak')) {
    return 'Mati Total'
  }
  if (lower.includes('tablet') || lower.includes('ipad')) return 'Tablet & iPad'
  if (lower.includes('watch')) return 'Smartwatch'
  if (lower.includes('laptop') || lower.includes('macbook')) return 'Laptop & MacBook'
  if (lower.includes('earbud') || lower.includes('audio') || lower.includes('airpods')) {
    return 'Earbuds'
  }
  if (lower.includes('console') || lower.includes('game')) return 'Game Console'
  return 'Semua'
}

export const SellDevicePickerClient: React.FC = () => {
  const searchParams = useSearchParams()

  const [selectedDevice, setSelectedDevice] = useState<SellCategoryFilter>('Semua')
  const [selectedBrand, setSelectedBrand] = useState<string>('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [gadgetOpen, setGadgetOpen] = useState(true)
  const [brandOpen, setBrandOpen] = useState(true)
  const [showAllBrands, setShowAllBrands] = useState(false)

  const modeParam = searchParams.get('mode')
  const targetParam = searchParams.get('target')

  useEffect(() => {
    const qBrand = searchParams.get('brand')
    const qDevice = searchParams.get('device')
    const qModel = searchParams.get('model')

    if (qDevice) setSelectedDevice(normalizeCategoryParam(qDevice))
    if (qBrand) {
      const match = SELL_BRANDS.find((b) => b.name.toLowerCase() === qBrand.toLowerCase())
      setSelectedBrand(match ? match.name : 'Semua')
    }
    if (qModel) setSearchQuery(qModel)
  }, [searchParams])

  const isDeadMode = selectedDevice === 'Mati Total'

  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return SELL_MODELS.filter((item) => {
      if (!isDeadMode && selectedDevice !== 'Semua' && item.category !== selectedDevice) {
        return false
      }
      if (selectedBrand !== 'Semua' && item.brand !== selectedBrand) return false
      if (q) {
        const hay = `${item.brand} ${item.model} ${item.category} ${item.keywords ?? ''}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [selectedDevice, isDeadMode, selectedBrand, searchQuery])

  const shownModels = filteredModels.slice(0, visibleCount)
  const hasMore = filteredModels.length > visibleCount

  const visibleBrandsList = showAllBrands ? SELL_BRANDS : SELL_BRANDS.slice(0, BRAND_PREVIEW_COUNT)

  const activeDeviceLabel =
    SELL_CATEGORY_OPTIONS.find((opt) => opt.value === selectedDevice)?.label ?? 'Semua Perangkat'
  const activeBrandLabel = selectedBrand === 'Semua' ? 'Semua Merek' : selectedBrand

  const buildSurveyHref = (params: {
    device: string
    brand: string
    model: string
    dead?: boolean
  }) => {
    const sp = new URLSearchParams()
    sp.set('device', params.device)
    sp.set('brand', params.brand)
    sp.set('model', params.model)
    if (params.dead) sp.set('power', 'dead')
    if (modeParam) sp.set('mode', modeParam)
    if (targetParam) sp.set('target', targetParam)
    return `/user-survey?${sp.toString()}`
  }

  const handleDeviceChange = (val: SellCategoryFilter) => {
    setSelectedDevice(val)
    setVisibleCount(INITIAL_VISIBLE)
  }

  const handleBrandChange = (val: string) => {
    setSelectedBrand(val)
    setVisibleCount(INITIAL_VISIBLE)
  }

  const filterPanels = (
    <div className="space-y-3">
      {/* Pilih Gadget */}
      <div className="overflow-hidden rounded-lg border border-[#E2D8CA] bg-[#FFFDF9]">
        <button
          type="button"
          aria-expanded={gadgetOpen}
          onClick={() => setGadgetOpen((prev) => !prev)}
          className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#F4ECE1]/40"
        >
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-[#2C221B]">Pilih Gadget</span>
            <span className="block truncate text-xs text-[#725534]">{activeDeviceLabel}</span>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#625448] transition-transform ${
              gadgetOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {gadgetOpen && (
          <div className="max-h-[40vh] overflow-y-auto border-t border-[#EAE0D5] px-4 py-3">
            <fieldset>
              <legend className="sr-only">Pilih kategori gadget</legend>
              <div className="space-y-1">
                {SELL_CATEGORY_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className="flex min-h-[38px] cursor-pointer items-center gap-3 rounded px-1 text-sm text-[#2C221B] hover:bg-[#F4ECE1]/45"
                  >
                    <input
                      type="radio"
                      name="sort_device"
                      value={opt.value}
                      checked={selectedDevice === opt.value}
                      onChange={() => handleDeviceChange(opt.value)}
                      className="h-4 w-4 shrink-0 accent-[#2C221B]"
                    />
                    <span className={selectedDevice === opt.value ? 'font-semibold' : 'font-normal'}>
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </div>

      {/* Pilih Brand */}
      <div className="overflow-hidden rounded-lg border border-[#E2D8CA] bg-[#FFFDF9]">
        <button
          type="button"
          aria-expanded={brandOpen}
          onClick={() => setBrandOpen((prev) => !prev)}
          className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-[#F4ECE1]/40"
        >
          <div className="min-w-0">
            <span className="block text-sm font-semibold text-[#2C221B]">Pilih Brand</span>
            <span className="block truncate text-xs text-[#725534]">{activeBrandLabel}</span>
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#625448] transition-transform ${
              brandOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {brandOpen && (
          <div className="max-h-[42vh] overflow-y-auto border-t border-[#EAE0D5] px-4 py-3">
            <fieldset>
              <legend className="sr-only">Pilih merek gadget</legend>
              <div className="space-y-1">
                <label className="flex min-h-[38px] cursor-pointer items-center gap-3 rounded px-1 text-sm text-[#2C221B] hover:bg-[#F4ECE1]/45">
                  <input
                    type="radio"
                    name="sort_brand"
                    value="Semua"
                    checked={selectedBrand === 'Semua'}
                    onChange={() => handleBrandChange('Semua')}
                    className="h-4 w-4 shrink-0 accent-[#2C221B]"
                  />
                  <span className={selectedBrand === 'Semua' ? 'font-semibold' : 'font-normal'}>
                    Semua Merek
                  </span>
                </label>
                {SELL_BRANDS.map((brand) => (
                  <label
                    key={brand.name}
                    className="flex min-h-[38px] cursor-pointer items-center gap-3 rounded px-1 text-sm text-[#2C221B] hover:bg-[#F4ECE1]/45"
                  >
                    <input
                      type="radio"
                      name="sort_brand"
                      value={brand.name}
                      checked={selectedBrand === brand.name}
                      onChange={() => handleBrandChange(brand.name)}
                      className="h-4 w-4 shrink-0 accent-[#2C221B]"
                    />
                    <span className={selectedBrand === brand.name ? 'font-semibold' : 'font-normal'}>
                      {brand.name}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div className="bg-[#FAF7F2] text-[#2C221B]">
      {/* Main Browse Section matching maujual.com/trade-in-or-sell/all/all */}
      <section className="mj-container pb-14 pt-6 sm:pb-20 sm:pt-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-[#625448] sm:mb-6">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-[#2C221B]">
                Halaman Utama
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[#B9A489]" />
            </li>
            <li aria-current="page" className="font-medium text-[#2C221B]">
              Jual Gadget
            </li>
          </ol>
        </nav>

        {/* Heading */}
        <div className="max-w-2xl">
          <h1 className="font-editorial text-[clamp(1.55rem,3vw,2.15rem)] font-semibold leading-[1.2] text-[#2C221B]">
            Jual Gadget Lamamu Sekarang
          </h1>
          <p className="mt-1.5 text-sm font-normal text-[#5A4C41] sm:text-base">
            Pilih model device, lalu jual untuk upgrade atau dapatkan cash langsung.
          </p>
        </div>

        {/* 2-Column Mode Selector Strip (Tukar Tambah | Jual Langsung) */}
        <div className="mx-auto mt-6 max-w-4xl rounded-xl border border-[#E2D8CA] bg-[#FFFDF9] p-3 sm:mt-7 sm:p-5 sm:px-8">
          <div className="grid grid-cols-1 gap-4 divide-y divide-[#EAE0D5] sm:grid-cols-2 sm:gap-0 sm:divide-x sm:divide-y-0">
            <Link
              href="/tukar-tambah"
              className="group flex items-center gap-3.5 pb-4 transition-colors sm:pb-0 sm:pr-6"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F4ECE1] text-[#725534]">
                <ArrowLeftRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#2C221B] group-hover:text-[#725534]">
                  Tukar tambah ke upgrade
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#625448]">
                  Upgrade ke unit ready dengan potongan dari gadget lama
                </p>
              </div>
            </Link>

            <a
              href="#daftar-model"
              className="group flex items-center gap-3.5 pt-4 transition-colors sm:pl-6 sm:pt-0"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F4ECE1] text-[#725534]">
                <Banknote className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#2C221B] group-hover:text-[#725534]">
                  Jual langsung
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#625448]">
                  Dapat uang tanpa harus beli unit baru
                </p>
              </div>
            </a>
          </div>
        </div>

        {/* Full-Width Search Input */}
        <div id="daftar-model" className="relative mt-6 scroll-mt-24 sm:mt-8">
          <label htmlFor="mj-sell-search" className="sr-only">
            Cari model atau brand gadget kamu
          </label>
          <div className="flex items-center rounded-lg border border-[#D8CBB9] bg-[#FFFDF9] px-3.5 focus-within:border-[#725534]">
            <Search className="h-5 w-5 shrink-0 text-[#625448]" aria-hidden="true" />
            <input
              id="mj-sell-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setVisibleCount(INITIAL_VISIBLE)
              }}
              placeholder="Cari model atau brand gadget kamu"
              className="h-12 w-full bg-transparent px-3 text-sm text-[#2C221B] placeholder-[#625448]/75 sm:h-14 sm:text-base"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => setSearchQuery('')}
                className="flex h-9 w-9 shrink-0 items-center justify-center text-[#625448] hover:text-[#2C221B]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Filter Toggle Bar */}
        <div className="mt-4 lg:hidden">
          <button
            type="button"
            aria-expanded={mobileFilterOpen}
            onClick={() => setMobileFilterOpen((prev) => !prev)}
            className="flex min-h-[48px] w-full items-center justify-between rounded-lg border border-[#D8CBB9] bg-[#F4ECE1]/75 px-4 py-2.5 text-left text-sm font-medium text-[#2C221B]"
          >
            <span className="truncate">
              Filter: <span className="font-semibold">{activeDeviceLabel}</span>,{' '}
              <span className="font-semibold">{activeBrandLabel}</span>
            </span>
            <ChevronDown
              className={`ml-2 h-4 w-4 shrink-0 text-[#625448] transition-transform ${
                mobileFilterOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
          {mobileFilterOpen && <div className="mt-3">{filterPanels}</div>}
        </div>

        {/* 9-Column Main Grid: Sidebar (2) + Product Cards (7) */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:mt-8 lg:grid-cols-9">
          {/* Sticky Desktop Sidebar */}
          <aside className="hidden lg:col-span-2 lg:block">
            <div className="sticky top-24">{filterPanels}</div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A4C41] sm:text-sm">
              <p className="italic">
                {isDeadMode
                  ? 'Mode Mati Total aktif. Pilih model untuk lanjut survei kondisi.'
                  : 'Pilih model untuk lanjut ke survei kondisi'}
              </p>
              <span className="tabular-nums text-[#625448]">
                Menampilkan {shownModels.length} dari {filteredModels.length} model
              </span>
            </div>

            {shownModels.length > 0 ? (
              <>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
                  {shownModels.map((item) => (
                    <Link
                      key={item.id}
                      href={buildSurveyHref({
                        device: item.category,
                        brand: item.brand,
                        model: item.model,
                        dead: isDeadMode,
                      })}
                      className="group flex h-full flex-col rounded-lg border border-[#E2D8CA] bg-[#FFFDF9] p-3 text-center transition-colors hover:border-[#8E6E46]"
                    >
                      <div className="mx-auto flex aspect-square w-full max-w-[144px] items-center justify-center rounded-md bg-[#F4ECE1]/45 p-2">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.model}
                            width={144}
                            height={144}
                            loading="lazy"
                            className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <span className="text-xs font-semibold text-[#625448]">{item.brand}</span>
                        )}
                      </div>
                      <div className="mt-3 flex flex-1 flex-col justify-between">
                        <p className="line-clamp-2 text-[13px] font-semibold leading-snug text-[#2C221B] sm:text-sm">
                          {item.model}
                        </p>
                        <p className="mt-1.5 text-xs text-[#625448]">
                          Cek taksiran di survei
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>

                {hasMore && (
                  <div className="mt-8 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + INITIAL_VISIBLE)}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#2C221B] bg-transparent px-8 text-sm font-medium text-[#2C221B] transition-colors hover:bg-[#2C221B] hover:text-[#FAF7F2]"
                    >
                      Lihat Lebih Banyak
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-lg border border-[#E2D8CA] bg-[#FFFDF9] px-6 py-12 text-center">
                <p className="text-base font-semibold text-[#2C221B]">
                  Model &ldquo;{searchQuery}&rdquo; belum ada di daftar.
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#5A4C41]">
                  Kamu tetap bisa langsung masuk ke halaman survei dan menuliskan tipe perangkatmu
                  secara manual.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href={buildSurveyHref({
                      device:
                        selectedDevice === 'Semua' || selectedDevice === 'Mati Total'
                          ? 'Smartphone'
                          : selectedDevice,
                      brand: selectedBrand === 'Semua' ? 'Lainnya' : selectedBrand,
                      model: searchQuery.trim() || 'Perangkat Lainnya',
                      dead: isDeadMode,
                    })}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#2C221B] px-6 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A2E26]"
                  >
                    Lanjut survei untuk &ldquo;{searchQuery.trim() || 'model lain'}&rdquo;
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDevice('Semua')
                      setSelectedBrand('Semua')
                      setSearchQuery('')
                    }}
                    className="inline-flex min-h-[46px] items-center px-4 text-sm font-medium text-[#725534] underline underline-offset-4 hover:text-[#2C221B]"
                  >
                    Reset filter
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Jual Gadget Berdasarkan Merek */}
      <section className="border-t border-[#E6DDD0] bg-[#FFFDF9] py-14 sm:py-20">
        <div className="mj-container text-center">
          <h2 className="font-editorial text-[clamp(1.45rem,2.6vw,2.05rem)] font-semibold text-[#2C221B]">
            Jual Gadget Berdasarkan Merek
          </h2>
          <p className="mt-2 text-sm text-[#5A4C41] sm:text-base">
            Temukan gadgetmu dan dapatkan penawaran terbaik.
          </p>

          <div className="mx-auto mt-8 grid max-w-5xl grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4 md:grid-cols-6">
            {visibleBrandsList.map((brand) => (
              <button
                key={brand.name}
                type="button"
                onClick={() => {
                  handleBrandChange(brand.name)
                  document
                    .getElementById('daftar-model')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                aria-label={`Tampilkan perangkat merek ${brand.name}`}
                className="flex min-h-[68px] items-center justify-center rounded-lg border border-[#EAE0D5] bg-[#FAF7F2]/60 px-3 transition-colors hover:border-[#8E6E46] hover:bg-[#F4ECE1]/60"
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  width={84}
                  height={26}
                  loading="lazy"
                  className="h-5 w-auto max-w-[78px] object-contain opacity-80 sm:h-6"
                />
              </button>
            ))}
          </div>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => setShowAllBrands((prev) => !prev)}
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#D8CBB9] px-6 text-sm font-medium text-[#2C221B] transition-colors hover:border-[#2C221B]"
            >
              <span>{showAllBrands ? 'Tampilkan Lebih Sedikit' : 'Lihat Semua Brand'}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${showAllBrands ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
