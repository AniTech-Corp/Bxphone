'use client'

import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  ALL_BRANDS,
  DEVICE_CATEGORIES,
  PHONE_SERIES_CATEGORIES,
  type DeviceCategory,
  type PhoneBrand,
  type PhoneProduct,
  type PhoneSeriesCategory,
  type UnitConditionType,
  type UnitRegionStatus,
} from '@/data/products'
import { CatalogSection, UnitDetailModal } from '@/components/CatalogSection'
import { QuickOrderModal } from '@/components/QuickOrderModal'
import { useShop } from '@/components/ShopContext'

export const KatalogClient: React.FC = () => {
  const searchParams = useSearchParams()
  const { wishlist, toggleWishlist, addToCart } = useShop()

  const [searchQuery, setSearchQuery] = useState('')
  const [deviceType, setDeviceType] = useState<'Semua' | DeviceCategory>('Semua')
  const [brand, setBrand] = useState<'Semua' | PhoneBrand>('Semua')
  const [condition, setCondition] = useState<'Semua' | UnitConditionType>('Semua')
  const [region, setRegion] = useState<'Semua' | UnitRegionStatus>('Semua')
  const [series, setSeries] = useState<'Semua' | PhoneSeriesCategory>('Semua')
  const [selectedUnit, setSelectedUnit] = useState<PhoneProduct | null>(null)
  const [orderUnit, setOrderUnit] = useState<PhoneProduct | null>(null)

  useEffect(() => {
    const q = searchParams.get('q')
    const d = searchParams.get('device')
    const b = searchParams.get('brand')
    const c = searchParams.get('condition')
    const r = searchParams.get('region')
    const s = searchParams.get('series')

    setSearchQuery(q ?? '')
    setDeviceType(
      d && DEVICE_CATEGORIES.includes(d as DeviceCategory) ? (d as DeviceCategory) : 'Semua',
    )
    setBrand(b && ALL_BRANDS.includes(b as PhoneBrand) ? (b as PhoneBrand) : 'Semua')
    setCondition(
      c === 'Baru Segel' || c === 'Bekas Terkurasi' ? (c as UnitConditionType) : 'Semua',
    )
    setRegion(
      r === 'Ex-iBox' || r === 'Ex-Inter All Op' || r === 'Resmi SEIN' || r === 'Resmi ID'
        ? (r as UnitRegionStatus)
        : 'Semua',
    )
    setSeries(
      s && PHONE_SERIES_CATEGORIES.includes(s as PhoneSeriesCategory)
        ? (s as PhoneSeriesCategory)
        : 'Semua',
    )
  }, [searchParams])

  return (
    <>
      <CatalogSection
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
        deviceTypeFilter={deviceType}
        brandFilter={brand}
        conditionFilter={condition}
        regionFilter={region}
        seriesFilter={series}
        onDeviceTypeChange={setDeviceType}
        onBrandChange={setBrand}
        onConditionChange={setCondition}
        onRegionChange={setRegion}
        onSeriesChange={setSeries}
        onInspectUnit={setSelectedUnit}
        onOrderUnit={setOrderUnit}
        onAddToCart={addToCart}
        wishlist={wishlist}
        onToggleWishlist={toggleWishlist}
      />
      <UnitDetailModal
        unit={selectedUnit}
        onClose={() => setSelectedUnit(null)}
        onAddToCart={addToCart}
      />
      <QuickOrderModal unit={orderUnit} onClose={() => setOrderUnit(null)} />
    </>
  )
}
