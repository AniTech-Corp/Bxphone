'use client'

import React, { useEffect, useMemo, useState } from 'react'
import {
  Download,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { formatRupiah } from '@/config/store'
import {
  ALL_BRANDS,
  DEVICE_CATEGORIES,
  PHONE_SERIES_CATEGORIES,
  type DeviceCategory,
  type PhoneBrand,
  type PhoneProduct,
  type PhoneSeriesCategory,
  type StockStatus,
  type UnitConditionType,
  type UnitGrade,
  type UnitRegionStatus,
} from '@/data/products'

interface AdminUnitsViewProps {
  units: PhoneProduct[]
  onUnitsChange: (next: PhoneProduct[]) => void
  onNotify: (message: string, kind?: 'success' | 'error') => void
}

interface UnitDraft {
  id?: string
  code: string
  deviceType: DeviceCategory
  brand: PhoneBrand
  seriesCategory: PhoneSeriesCategory
  model: string
  storage: string
  color: string
  colorHex: string
  regionStatus: UnitRegionStatus
  condition: UnitConditionType
  batteryHealth: number
  completeness: PhoneProduct['completeness']
  threeUToolsStatus: string
  price: number
  originalPrice: string
  stockStatus: StockStatus
  grade: UnitGrade
  warrantyLabel: string
  conditionScore: string
  honestNotesText: string
  imageUrl: string
}

function emptyDraft(): UnitDraft {
  return {
    code: '',
    deviceType: 'Smartphone',
    brand: 'Apple',
    seriesCategory: 'iPhone 15 Series',
    model: '',
    storage: '128 GB',
    color: 'Black',
    colorHex: '#2C221B',
    regionStatus: 'Ex-iBox',
    condition: 'Bekas Terkurasi',
    batteryHealth: 95,
    completeness: 'Fullset Ori',
    threeUToolsStatus: 'Skor 100% Hijau · Cek bersama saat COD',
    price: 0,
    originalPrice: '',
    stockStatus: 'Ready',
    grade: 'Like New',
    warrantyLabel: 'Garansi Toko 30 Hari',
    conditionScore: '98% Mulus',
    honestNotesText: 'Unit lolos pengecekan fisik dan fungsi.\nBisa cek ulang bersama saat COD.',
    imageUrl: '',
  }
}

function draftFromUnit(unit: PhoneProduct): UnitDraft {
  return {
    id: unit.id,
    code: unit.code,
    deviceType: unit.deviceType,
    brand: unit.brand,
    seriesCategory: unit.seriesCategory,
    model: unit.model,
    storage: unit.storage,
    color: unit.color,
    colorHex: unit.colorHex,
    regionStatus: unit.regionStatus,
    condition: unit.condition ?? 'Bekas Terkurasi',
    batteryHealth: unit.batteryHealth,
    completeness: unit.completeness,
    threeUToolsStatus: unit.threeUToolsStatus,
    price: unit.price,
    originalPrice: unit.originalPrice ? String(unit.originalPrice) : '',
    stockStatus: unit.stockStatus,
    grade: unit.grade,
    warrantyLabel: unit.warrantyLabel,
    conditionScore: unit.conditionScore,
    honestNotesText: unit.honestNotes.join('\n'),
    imageUrl: unit.imageUrl ?? '',
  }
}

export const AdminUnitsView: React.FC<AdminUnitsViewProps> = ({
  units,
  onUnitsChange,
  onNotify,
}) => {
  const [search, setSearch] = useState('')
  const [deviceFilter, setDeviceFilter] = useState<'Semua' | DeviceCategory>('Semua')
  const [stockFilter, setStockFilter] = useState<'Semua' | StockStatus>('Semua')
  const [conditionFilter, setConditionFilter] = useState<'Semua' | UnitConditionType>('Semua')

  const [modalOpen, setModalOpen] = useState(false)
  const [draft, setDraft] = useState<UnitDraft>(emptyDraft)
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) setModalOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalOpen, saving])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return units.filter((u) => {
      if (deviceFilter !== 'Semua' && u.deviceType !== deviceFilter) return false
      if (stockFilter !== 'Semua' && u.stockStatus !== stockFilter) return false
      const cond = u.condition ?? 'Bekas Terkurasi'
      if (conditionFilter !== 'Semua' && cond !== conditionFilter) return false
      if (!q) return true
      return (
        u.code.toLowerCase().includes(q) ||
        u.model.toLowerCase().includes(q) ||
        u.brand.toLowerCase().includes(q) ||
        u.storage.toLowerCase().includes(q) ||
        u.color.toLowerCase().includes(q)
      )
    })
  }, [units, search, deviceFilter, stockFilter, conditionFilter])

  const openAdd = () => {
    setFormError('')
    setDraft(emptyDraft())
    setModalOpen(true)
  }

  const openEdit = (unit: PhoneProduct) => {
    setFormError('')
    setDraft(draftFromUnit(unit))
    setModalOpen(true)
  }

  const toggleStock = async (unit: PhoneProduct) => {
    const nextStock: StockStatus = unit.stockStatus === 'Ready' ? 'Terjual' : 'Ready'
    setTogglingId(unit.id)
    try {
      const res = await fetch('/api/admin/units', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: unit.id, stockStatus: nextStock }),
      })
      const data = (await res.json()) as { ok?: boolean; unit?: PhoneProduct; error?: string }
      if (!res.ok || !data.ok || !data.unit) {
        onNotify(data.error || 'Gagal memperbarui status stok.', 'error')
        return
      }
      onUnitsChange(units.map((item) => (item.id === unit.id ? data.unit! : item)))
      onNotify(`${unit.code} diubah menjadi ${nextStock}.`)
    } catch {
      onNotify('Koneksi server gagal saat mengubah stok.', 'error')
    } finally {
      setTogglingId(null)
    }
  }

  const deleteUnit = async (unit: PhoneProduct) => {
    const ok = window.confirm(`Hapus unit ${unit.code} (${unit.model}) dari katalog admin?`)
    if (!ok) return
    setDeletingId(unit.id)
    try {
      const res = await fetch(`/api/admin/units?id=${encodeURIComponent(unit.id)}`, {
        method: 'DELETE',
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        onNotify(data.error || 'Gagal menghapus unit.', 'error')
        return
      }
      onUnitsChange(units.filter((u) => u.id !== unit.id))
      onNotify(`Unit ${unit.code} dihapus.`)
    } catch {
      onNotify('Koneksi server gagal saat menghapus unit.', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return
    setFormError('')

    if (!draft.code.trim()) {
      setFormError('Kode unit wajib diisi.')
      return
    }
    if (!draft.model.trim()) {
      setFormError('Nama model wajib diisi.')
      return
    }
    if (!Number.isFinite(draft.price) || draft.price <= 0) {
      setFormError('Masukkan harga jual lebih dari 0.')
      return
    }

    setSaving(true)
    const isEdit = Boolean(draft.id)
    const payload = {
      ...(isEdit ? { id: draft.id } : {}),
      code: draft.code.trim().toUpperCase(),
      deviceType: draft.deviceType,
      brand: draft.brand,
      seriesCategory: draft.seriesCategory,
      model: draft.model.trim(),
      storage: draft.storage.trim(),
      color: draft.color.trim(),
      colorHex: draft.colorHex.trim() || '#2C221B',
      regionStatus: draft.regionStatus,
      condition: draft.condition,
      batteryHealth: draft.batteryHealth,
      completeness: draft.completeness,
      threeUToolsStatus: draft.threeUToolsStatus.trim(),
      price: Math.round(draft.price),
      originalPrice: draft.originalPrice ? Math.round(Number(draft.originalPrice)) : undefined,
      stockStatus: draft.stockStatus,
      grade: draft.grade,
      warrantyLabel: draft.warrantyLabel.trim(),
      conditionScore: draft.conditionScore.trim(),
      honestNotes: draft.honestNotesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: draft.imageUrl.trim() || undefined,
    }

    try {
      const res = await fetch('/api/admin/units', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = (await res.json()) as { ok?: boolean; unit?: PhoneProduct; error?: string }
      if (!res.ok || !data.ok || !data.unit) {
        setFormError(data.error || 'Gagal menyimpan data unit.')
        return
      }
      if (isEdit) {
        onUnitsChange(units.map((u) => (u.id === data.unit!.id ? data.unit! : u)))
        onNotify(`Unit ${data.unit.code} diperbarui.`)
      } else {
        onUnitsChange([data.unit, ...units])
        onNotify(`Unit baru ${data.unit.code} ditambahkan.`)
      }
      setModalOpen(false)
    } catch {
      setFormError('Tidak dapat terhubung ke server.')
    } finally {
      setSaving(false)
    }
  }

  const exportProductsJson = () => {
    const content = `// Snapshot export dari Dashboard Admin BexPhone (${new Date().toISOString()})\nexport const EXPORTED_PHONE_PRODUCTS = ${JSON.stringify(units, null, 2)} as const\n`
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bexphone-products-export-${new Date().toISOString().slice(0, 10)}.ts`
    link.click()
    URL.revokeObjectURL(url)
    onNotify(`Export ${units.length} unit selesai (.ts).`)
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="unit-search" className="block text-xs font-medium text-[#5A4C41]">
                Cari Kode / Model
              </label>
              <div className="relative mt-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625448]"
                  aria-hidden="true"
                />
                <input
                  id="unit-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="IP15, MacBook, S24..."
                  className="h-11 w-full rounded-lg border border-[#C9B49A] bg-white pl-9 pr-3 text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#725534]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="unit-device-filter" className="block text-xs font-medium text-[#5A4C41]">
                Kategori Perangkat
              </label>
              <select
                id="unit-device-filter"
                value={deviceFilter}
                onChange={(e) => setDeviceFilter(e.target.value as 'Semua' | DeviceCategory)}
                className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
              >
                <option value="Semua">Semua kategori</option>
                {DEVICE_CATEGORIES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="unit-condition-filter" className="block text-xs font-medium text-[#5A4C41]">
                Kondisi
              </label>
              <select
                id="unit-condition-filter"
                value={conditionFilter}
                onChange={(e) =>
                  setConditionFilter(e.target.value as 'Semua' | UnitConditionType)
                }
                className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
              >
                <option value="Semua">Semua kondisi</option>
                <option value="Baru Segel">Baru Segel</option>
                <option value="Bekas Terkurasi">Bekas Terkurasi</option>
              </select>
            </div>

            <div>
              <label htmlFor="unit-stock-filter" className="block text-xs font-medium text-[#5A4C41]">
                Status Stok
              </label>
              <select
                id="unit-stock-filter"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as 'Semua' | StockStatus)}
                className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
              >
                <option value="Semua">Semua status</option>
                <option value="Ready">Ready</option>
                <option value="Terjual">Terjual</option>
              </select>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportProductsJson}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3.5 text-sm font-medium text-[#2C221B] hover:bg-[#EFE6DA]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export .ts</span>
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#745835] px-4 text-sm font-medium text-white hover:bg-[#5E4629]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Unit</span>
            </button>
          </div>
        </div>
      </div>

      {/* Info persistence */}
      <p className="text-xs text-[#625448]">
        Menampilkan <strong className="text-[#2C221B] tabular-nums">{filtered.length}</strong> dari{' '}
        <strong className="text-[#2C221B] tabular-nums">{units.length}</strong> unit. Perubahan
        tersimpan di <code className="font-mono">.data/units.json</code>. Gunakan{' '}
        <strong>Export .ts</strong> jika ingin memindahkan data permanen ke{' '}
        <code className="font-mono">src/data/products.ts</code>.
      </p>

      {/* Catalog Table */}
      <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9]">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#2C221B]">
              Tidak ada unit yang sesuai filter
            </p>
            <p className="mt-1 text-xs text-[#625448]">
              Ubah kata kunci pencarian atau reset filter untuk melihat seluruh katalog.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setDeviceFilter('Semua')
                setStockFilter('Semua')
                setConditionFilter('Semua')
              }}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-4 text-sm font-medium text-[#2C221B]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFD3C3] bg-[#F4ECE1] text-xs font-semibold text-[#5A4C41]">
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Spesifikasi</th>
                  <th className="px-4 py-3">Harga</th>
                  <th className="px-4 py-3">Stok</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE6DA]">
                {filtered.map((unit) => {
                  const isReady = unit.stockStatus === 'Ready'
                  return (
                    <tr key={unit.id} className="hover:bg-[#FAF7F2]">
                      <td className="px-4 py-3 align-middle">
                        <div className="flex items-center gap-3">
                          {unit.imageUrl ? (
                            <img
                              src={unit.imageUrl}
                              alt={`${unit.model} ${unit.color}`}
                              width={48}
                              height={48}
                              className="h-12 w-12 shrink-0 rounded-lg border border-[#EAE0D5] object-cover"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#EAE0D5] bg-[#F4ECE1] font-mono text-[10px] font-semibold text-[#625448]"
                            >
                              {unit.code.slice(0, 4)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-mono text-[11px] font-semibold text-[#725534]">
                              {unit.code}
                            </p>
                            <p className="truncate font-semibold text-[#2C221B]">{unit.model}</p>
                            <p className="text-xs text-[#625448]">
                              {unit.brand} · {unit.condition ?? 'Bekas Terkurasi'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3 align-middle text-xs text-[#5A4C41]">
                        <p className="font-medium text-[#2C221B]">
                          {unit.storage} · {unit.color}
                        </p>
                        <p className="mt-0.5 tabular-nums">
                          {unit.regionStatus} · BH {unit.batteryHealth}% · {unit.grade}
                        </p>
                      </td>

                      <td className="px-4 py-3 align-middle font-mono text-sm font-semibold text-[#2C221B] tabular-nums">
                        {formatRupiah(unit.price)}
                      </td>

                      <td className="px-4 py-3 align-middle">
                        <button
                          type="button"
                          disabled={togglingId === unit.id}
                          onClick={() => void toggleStock(unit)}
                          title="Klik untuk ubah status Ready / Terjual"
                          className={`inline-flex min-h-[38px] items-center rounded-md border px-3 text-xs font-semibold transition-colors disabled:opacity-60 ${
                            isReady
                              ? 'border-[#A8D5BA] bg-[#EDF7F1] text-[#1F5738] hover:bg-[#DCF0E4]'
                              : 'border-[#C9B49A] bg-[#F4ECE1] text-[#5A4C41] hover:bg-[#EAE0D5]'
                          }`}
                        >
                          {togglingId === unit.id ? '...' : unit.stockStatus}
                        </button>
                      </td>

                      <td className="px-4 py-3 align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(unit)}
                            aria-label={`Edit unit ${unit.code}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#C9B49A] bg-[#FAF7F2] text-[#2C221B] hover:bg-[#EFE6DA]"
                          >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteUnit(unit)}
                            disabled={deletingId === unit.id}
                            aria-label={`Hapus unit ${unit.code}`}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] text-[#8A2424] hover:bg-[#F9E1E1] disabled:opacity-50"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Unit Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unit-modal-title"
          onClick={() => {
            if (!saving) setModalOpen(false)
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#211914]/55 p-0 sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-[#DFD3C3] bg-[#FFFDF9] shadow-xl sm:rounded-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EAE0D5] bg-[#FFFDF9] px-5 py-4">
              <h2 id="unit-modal-title" className="text-base font-semibold text-[#2C221B]">
                {draft.id ? `Edit Unit ${draft.code}` : 'Tambah Unit Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={saving}
                aria-label="Tutup form unit"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#C9B49A] text-[#5A4C41] hover:bg-[#FAF7F2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 p-5">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#8A2424]"
                >
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="u-code" className="block text-xs font-semibold text-[#2C221B]">
                    Kode Unit
                  </label>
                  <input
                    id="u-code"
                    type="text"
                    required
                    value={draft.code}
                    onChange={(e) => setDraft({ ...draft, code: e.target.value })}
                    placeholder="IP15-02"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm uppercase text-[#2C221B]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="u-model" className="block text-xs font-semibold text-[#2C221B]">
                    Nama Model
                  </label>
                  <input
                    id="u-model"
                    type="text"
                    required
                    value={draft.model}
                    onChange={(e) => setDraft({ ...draft, model: e.target.value })}
                    placeholder="Contoh: iPhone 15 Pro"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="u-device" className="block text-xs font-semibold text-[#2C221B]">
                    Kategori
                  </label>
                  <select
                    id="u-device"
                    value={draft.deviceType}
                    onChange={(e) =>
                      setDraft({ ...draft, deviceType: e.target.value as DeviceCategory })
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    {DEVICE_CATEGORIES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="u-brand" className="block text-xs font-semibold text-[#2C221B]">
                    Merek
                  </label>
                  <select
                    id="u-brand"
                    value={draft.brand}
                    onChange={(e) => setDraft({ ...draft, brand: e.target.value as PhoneBrand })}
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    {ALL_BRANDS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="u-series" className="block text-xs font-semibold text-[#2C221B]">
                    Seri Katalog
                  </label>
                  <select
                    id="u-series"
                    value={draft.seriesCategory}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        seriesCategory: e.target.value as PhoneSeriesCategory,
                      })
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    {PHONE_SERIES_CATEGORIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="u-storage" className="block text-xs font-semibold text-[#2C221B]">
                    Penyimpanan / RAM
                  </label>
                  <input
                    id="u-storage"
                    type="text"
                    required
                    value={draft.storage}
                    onChange={(e) => setDraft({ ...draft, storage: e.target.value })}
                    placeholder="256 GB"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="u-color" className="block text-xs font-semibold text-[#2C221B]">
                    Warna
                  </label>
                  <input
                    id="u-color"
                    type="text"
                    value={draft.color}
                    onChange={(e) => setDraft({ ...draft, color: e.target.value })}
                    placeholder="Natural Titanium"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="u-bh" className="block text-xs font-semibold text-[#2C221B]">
                    Battery Health (%)
                  </label>
                  <input
                    id="u-bh"
                    type="number"
                    min={0}
                    max={100}
                    value={draft.batteryHealth}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        batteryHealth: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                      })
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="u-region" className="block text-xs font-semibold text-[#2C221B]">
                    Status Region
                  </label>
                  <select
                    id="u-region"
                    value={draft.regionStatus}
                    onChange={(e) =>
                      setDraft({ ...draft, regionStatus: e.target.value as UnitRegionStatus })
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    <option value="Ex-iBox">Ex-iBox</option>
                    <option value="Ex-Inter All Op">Ex-Inter All Op</option>
                    <option value="Resmi SEIN">Resmi SEIN</option>
                    <option value="Resmi ID">Resmi ID</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="u-cond" className="block text-xs font-semibold text-[#2C221B]">
                    Kondisi
                  </label>
                  <select
                    id="u-cond"
                    value={draft.condition}
                    onChange={(e) =>
                      setDraft({ ...draft, condition: e.target.value as UnitConditionType })
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    <option value="Bekas Terkurasi">Bekas Terkurasi</option>
                    <option value="Baru Segel">Baru Segel</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="u-grade" className="block text-xs font-semibold text-[#2C221B]">
                    Grade Fisik
                  </label>
                  <select
                    id="u-grade"
                    value={draft.grade}
                    onChange={(e) => setDraft({ ...draft, grade: e.target.value as UnitGrade })}
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    <option value="Like New">Like New</option>
                    <option value="Mulus">Mulus</option>
                    <option value="Good">Good</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="u-price" className="block text-xs font-semibold text-[#2C221B]">
                    Harga Jual (Rp)
                  </label>
                  <input
                    id="u-price"
                    type="number"
                    required
                    min={0}
                    step={50000}
                    value={draft.price || ''}
                    onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) || 0 })}
                    placeholder="12500000"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="u-orig-price" className="block text-xs font-semibold text-[#2C221B]">
                    Harga Coret (opsional)
                  </label>
                  <input
                    id="u-orig-price"
                    type="number"
                    min={0}
                    step={50000}
                    value={draft.originalPrice}
                    onChange={(e) => setDraft({ ...draft, originalPrice: e.target.value })}
                    placeholder="Kosongkan jika tidak ada"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="u-stock" className="block text-xs font-semibold text-[#2C221B]">
                    Status Stok
                  </label>
                  <select
                    id="u-stock"
                    value={draft.stockStatus}
                    onChange={(e) =>
                      setDraft({ ...draft, stockStatus: e.target.value as StockStatus })
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    <option value="Ready">Ready</option>
                    <option value="Terjual">Terjual</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="u-complete" className="block text-xs font-semibold text-[#2C221B]">
                    Kelengkapan
                  </label>
                  <select
                    id="u-complete"
                    value={draft.completeness}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        completeness: e.target.value as PhoneProduct['completeness'],
                      })
                    }
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  >
                    <option value="Fullset Ori">Fullset Ori</option>
                    <option value="Fullset OEM">Fullset OEM</option>
                    <option value="Unit Only (Batangan)">Unit Only (Batangan)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="u-img" className="block text-xs font-semibold text-[#2C221B]">
                    Path Gambar Lokal (opsional)
                  </label>
                  <input
                    id="u-img"
                    type="text"
                    value={draft.imageUrl}
                    onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
                    placeholder="/images/units/iphone-15.jpg"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-xs text-[#2C221B]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="u-3u" className="block text-xs font-semibold text-[#2C221B]">
                  Status Cek 3uTools / Segel
                </label>
                <input
                  id="u-3u"
                  type="text"
                  value={draft.threeUToolsStatus}
                  onChange={(e) => setDraft({ ...draft, threeUToolsStatus: e.target.value })}
                  className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                />
              </div>

              <div>
                <label htmlFor="u-notes" className="block text-xs font-semibold text-[#2C221B]">
                  Catatan Jujur Unit (satu baris per poin)
                </label>
                <textarea
                  id="u-notes"
                  rows={3}
                  value={draft.honestNotesText}
                  onChange={(e) => setDraft({ ...draft, honestNotesText: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#C9B49A] bg-white p-3 text-sm text-[#2C221B]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#C9B49A] bg-white px-4 text-sm font-medium text-[#2C221B]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#745835] px-5 text-sm font-semibold text-white hover:bg-[#5E4629] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{draft.id ? 'Simpan Perubahan' : 'Tambahkan Unit'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
