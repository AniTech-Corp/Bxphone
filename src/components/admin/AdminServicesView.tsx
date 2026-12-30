'use client'

import React, { useEffect, useState } from 'react'
import { Download, Loader2, Plus, Save, Trash2 } from 'lucide-react'
import {
  SERVICE_TYPES,
  type ServiceBrand,
  type ServiceModelPrice,
  type ServiceTypeId,
} from '@/data/services'

interface AdminServicesViewProps {
  services: ServiceModelPrice[]
  onServicesChange: (next: ServiceModelPrice[]) => void
  onNotify: (message: string, kind?: 'success' | 'error') => void
}

const SERVICE_BRANDS: ServiceBrand[] = [
  'iPhone',
  'Samsung',
  'Xiaomi / POCO',
  'OPPO / vivo / Lainnya',
]

export const AdminServicesView: React.FC<AdminServicesViewProps> = ({
  services,
  onServicesChange,
  onNotify,
}) => {
  const [drafts, setDrafts] = useState<ServiceModelPrice[]>(services)
  const [activeServiceType, setActiveServiceType] = useState<ServiceTypeId>('battery')
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [newModel, setNewModel] = useState('')
  const [newBrand, setNewBrand] = useState<ServiceBrand>('iPhone')

  useEffect(() => {
    if (!dirty) setDrafts(services)
  }, [services, dirty])

  const updatePrice = (
    idx: number,
    serviceId: ServiceTypeId,
    field: 'min' | 'max' | 'note',
    value: string,
  ) => {
    setDrafts((prev) =>
      prev.map((row, i) => {
        if (i !== idx) return row
        const current = row.prices[serviceId]
        return {
          ...row,
          prices: {
            ...row.prices,
            [serviceId]: {
              ...current,
              [field]:
                field === 'note' ? value : Math.max(0, Math.round(Number(value) || 0)),
            },
          },
        }
      }),
    )
    setDirty(true)
  }

  const addModel = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newModel.trim()
    if (!clean) return
    if (drafts.some((d) => d.model.toLowerCase() === clean.toLowerCase())) {
      onNotify(`Model "${clean}" sudah ada di daftar.`, 'error')
      return
    }
    const created: ServiceModelPrice = {
      model: clean,
      brand: newBrand,
      prices: {
        battery: { min: 0, max: 0 },
        lcd: { min: 0, max: 0 },
        backdoor: { min: 0, max: 0 },
        charging_port: { min: 0, max: 0 },
        motherboard_check: { min: 50000, max: 150000 },
      },
    }
    setDrafts((prev) => [created, ...prev])
    setNewModel('')
    setDirty(true)
    onNotify(`Model "${clean}" ditambahkan. Jangan lupa klik Simpan Tarif.`)
  }

  const removeModel = (idx: number) => {
    const target = drafts[idx]
    if (!target) return
    if (!window.confirm(`Hapus tarif servis untuk "${target.model}"?`)) return
    setDrafts((prev) => prev.filter((_, i) => i !== idx))
    setDirty(true)
  }

  const saveAll = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/services', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ services: drafts }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        services?: ServiceModelPrice[]
        error?: string
      }
      if (!res.ok || !data.ok || !data.services) {
        onNotify(data.error || 'Gagal menyimpan tarif servis.', 'error')
        return
      }
      setDrafts(data.services)
      onServicesChange(data.services)
      setDirty(false)
      onNotify('Seluruh tarif servis tersimpan.')
    } catch {
      onNotify('Koneksi server gagal saat menyimpan tarif.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const exportTs = () => {
    const text = `// Snapshot export dari Dashboard Admin BexPhone (${new Date().toISOString()})\nexport const EXPORTED_SERVICE_PRICING = ${JSON.stringify(drafts, null, 2)} as const\n`
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bexphone-services-export-${new Date().toISOString().slice(0, 10)}.ts`
    link.click()
    URL.revokeObjectURL(url)
    onNotify('Export tarif servis selesai (.ts).')
  }

  const currentMeta = SERVICE_TYPES.find((s) => s.id === activeServiceType) ?? SERVICE_TYPES[0]

  return (
    <div className="space-y-5">
      {/* Service type tabs */}
      <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Jenis servis">
            {SERVICE_TYPES.map((st) => {
              const active = st.id === activeServiceType
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveServiceType(st.id)}
                  className={`inline-flex min-h-[42px] items-center rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                      : 'border-[#C9B49A] bg-[#FAF7F2] text-[#2C221B] hover:bg-[#EFE6DA]'
                  }`}
                >
                  {st.label}
                </button>
              )
            })}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportTs}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3.5 text-sm font-medium text-[#2C221B] hover:bg-[#EFE6DA]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export .ts</span>
            </button>
            <button
              type="button"
              disabled={saving || !dirty}
              onClick={() => void saveAll()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#745835] px-4 text-sm font-semibold text-white hover:bg-[#5E4629] disabled:opacity-55"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{dirty ? 'Simpan Tarif' : 'Tersimpan'}</span>
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#625448]">
          <strong className="text-[#2C221B]">{currentMeta.label}:</strong> {currentMeta.shortDesc}{' '}
          Estimasi {currentMeta.durationLabel} · {currentMeta.warrantyLabel} ·{' '}
          {currentMeta.homeServiceReady ? 'Bisa Home Service' : 'Wajib cek di basecamp'}.
        </p>
      </div>

      {/* Add new model */}
      <form
        onSubmit={addModel}
        className="flex flex-col gap-3 rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label htmlFor="srv-new-model" className="block text-xs font-semibold text-[#2C221B]">
            Tambah Model Perangkat Baru
          </label>
          <input
            id="srv-new-model"
            type="text"
            value={newModel}
            onChange={(e) => setNewModel(e.target.value)}
            placeholder="Contoh: iPhone 16 / 16 Pro"
            className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
          />
        </div>
        <div className="sm:w-52">
          <label htmlFor="srv-new-brand" className="block text-xs font-semibold text-[#2C221B]">
            Grup Merek
          </label>
          <select
            id="srv-new-brand"
            value={newBrand}
            onChange={(e) => setNewBrand(e.target.value as ServiceBrand)}
            className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
          >
            {SERVICE_BRANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#2C221B] px-4 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A2E26]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Model</span>
        </button>
      </form>

      {/* Pricing table */}
      <div className="overflow-x-auto rounded-xl border border-[#DFD3C3] bg-[#FFFDF9]">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#DFD3C3] bg-[#F4ECE1] text-xs font-semibold text-[#5A4C41]">
              <th className="px-4 py-3">Model &amp; Merek</th>
              <th className="px-4 py-3">Harga Minimum (Rp)</th>
              <th className="px-4 py-3">Harga Maksimum (Rp)</th>
              <th className="px-4 py-3">Catatan Teknis</th>
              <th className="px-4 py-3 text-right">Hapus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFE6DA]">
            {drafts.map((row, idx) => {
              const price = row.prices[activeServiceType]
              return (
                <tr key={row.model} className="hover:bg-[#FAF7F2]">
                  <td className="px-4 py-3 align-middle">
                    <p className="font-semibold text-[#2C221B]">{row.model}</p>
                    <p className="text-xs text-[#625448]">{row.brand}</p>
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <label htmlFor={`min-${idx}`} className="sr-only">
                      Harga minimum {row.model}
                    </label>
                    <input
                      id={`min-${idx}`}
                      type="number"
                      min={0}
                      step={25000}
                      value={price.min}
                      onChange={(e) =>
                        updatePrice(idx, activeServiceType, 'min', e.target.value)
                      }
                      className="h-10 w-36 rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B] tabular-nums"
                    />
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <label htmlFor={`max-${idx}`} className="sr-only">
                      Harga maksimum {row.model}
                    </label>
                    <input
                      id={`max-${idx}`}
                      type="number"
                      min={0}
                      step={25000}
                      value={price.max}
                      onChange={(e) =>
                        updatePrice(idx, activeServiceType, 'max', e.target.value)
                      }
                      className="h-10 w-36 rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B] tabular-nums"
                    />
                  </td>
                  <td className="px-4 py-3 align-middle">
                    <label htmlFor={`note-${idx}`} className="sr-only">
                      Catatan teknis {row.model}
                    </label>
                    <input
                      id={`note-${idx}`}
                      type="text"
                      value={price.note ?? ''}
                      onChange={(e) =>
                        updatePrice(idx, activeServiceType, 'note', e.target.value)
                      }
                      placeholder="Opsional (mis: Garansi seal)"
                      className="h-10 w-full min-w-[200px] rounded-lg border border-[#C9B49A] bg-white px-3 text-xs text-[#2C221B]"
                    />
                  </td>
                  <td className="px-4 py-3 text-right align-middle">
                    <button
                      type="button"
                      onClick={() => removeModel(idx)}
                      aria-label={`Hapus model ${row.model}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] text-[#8A2424] hover:bg-[#F9E1E1]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
