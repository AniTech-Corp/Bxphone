'use client'

import React, { useEffect, useState } from 'react'
import { Download, Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { type AdminContentStore } from '@/lib/admin-types'

interface AdminContentViewProps {
  content: AdminContentStore
  onContentChange: (next: AdminContentStore) => void
  onNotify: (message: string, kind?: 'success' | 'error') => void
}

type ContentSubTab = 'locations' | 'banners' | 'articles' | 'testimonials'

export const AdminContentView: React.FC<AdminContentViewProps> = ({
  content,
  onContentChange,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<ContentSubTab>('locations')
  const [draft, setDraft] = useState<AdminContentStore>(content)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!dirty) setDraft(content)
  }, [content, dirty])

  const markDirty = (updater: (prev: AdminContentStore) => AdminContentStore) => {
    setDraft((prev) => updater(prev))
    setDirty(true)
  }

  const saveAll = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        content?: AdminContentStore
        error?: string
      }
      if (!res.ok || !data.ok || !data.content) {
        onNotify(data.error || 'Gagal menyimpan konten.', 'error')
        return
      }
      setDraft(data.content)
      onContentChange(data.content)
      setDirty(false)
      onNotify('Perubahan konten tersimpan di .data/content.json.')
    } catch {
      onNotify('Koneksi server gagal saat menyimpan konten.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const exportCurrent = () => {
    const filenameMap: Record<ContentSubTab, string> = {
      locations: 'bexphone-locations-export.json',
      banners: 'bexphone-banners-export.json',
      articles: 'bexphone-articles-export.json',
      testimonials: 'bexphone-testimonials-export.json',
    }
    const blob = new Blob([JSON.stringify(draft[subTab], null, 2)], {
      type: 'application/json;charset=utf-8;',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filenameMap[subTab]
    link.click()
    URL.revokeObjectURL(url)
    onNotify(`Berhasil export ${filenameMap[subTab]}.`)
  }

  const tabs: Array<{ id: ContentSubTab; label: string; count: number }> = [
    { id: 'locations', label: 'Lokasi COD', count: draft.locations.length },
    { id: 'banners', label: 'Banner Promo', count: draft.banners.length },
    { id: 'articles', label: 'Artikel Panduan', count: draft.articles.length },
    { id: 'testimonials', label: 'Testimoni', count: draft.testimonials.length },
  ]

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Jenis konten toko">
          {tabs.map((tab) => {
            const active = subTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                    : 'border-[#C9B49A] bg-[#FAF7F2] text-[#2C221B] hover:bg-[#EFE6DA]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    active ? 'bg-[#46372C] text-[#FAF7F2]' : 'bg-[#E9DDD0] text-[#2C221B]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportCurrent}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3.5 text-sm font-medium text-[#2C221B] hover:bg-[#EFE6DA]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export JSON</span>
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
            <span>{dirty ? 'Simpan Konten' : 'Tersimpan'}</span>
          </button>
        </div>
      </div>

      {/* LOCATIONS */}
      {subTab === 'locations' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#625448]">
              Titik basecamp &amp; area layanan COD / Home Service.
            </p>
            <button
              type="button"
              onClick={() =>
                markDirty((prev) => ({
                  ...prev,
                  locations: [
                    ...prev.locations,
                    {
                      id: `loc-${Date.now().toString(36)}`,
                      badge: 'Area COD & Home Service',
                      name: 'Area Baru',
                      area: 'Sebutkan kecamatan/kawasan',
                      etaLabel: 'Estimasi tiba 30-60 menit',
                      hours: 'Setiap Hari · 10.00 - 20.00 WIB',
                      transportNote: 'Konfirmasi via WhatsApp sebelum berangkat',
                      waText: 'Halo BexPhone, saya mau jadwalkan COD di area ini.',
                    },
                  ],
                }))
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#2C221B] px-3.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A2E26]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Lokasi</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {draft.locations.map((loc, idx) => (
              <div
                key={loc.id}
                className="space-y-3 rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <label htmlFor={`loc-name-${idx}`} className="sr-only">
                    Nama lokasi
                  </label>
                  <input
                    id={`loc-name-${idx}`}
                    type="text"
                    value={loc.name}
                    onChange={(e) =>
                      markDirty((prev) => ({
                        ...prev,
                        locations: prev.locations.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item,
                        ),
                      }))
                    }
                    className="h-10 flex-1 rounded-lg border border-[#C9B49A] bg-white px-3 text-sm font-semibold text-[#2C221B]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      markDirty((prev) => ({
                        ...prev,
                        locations: prev.locations.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label={`Hapus lokasi ${loc.name}`}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] text-[#8A2424]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div>
                  <label htmlFor={`loc-area-${idx}`} className="block text-[11px] font-medium text-[#625448]">
                    Cakupan Area
                  </label>
                  <input
                    id={`loc-area-${idx}`}
                    type="text"
                    value={loc.area}
                    onChange={(e) =>
                      markDirty((prev) => ({
                        ...prev,
                        locations: prev.locations.map((item, i) =>
                          i === idx ? { ...item, area: e.target.value } : item,
                        ),
                      }))
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-xs text-[#2C221B]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`loc-eta-${idx}`} className="block text-[11px] font-medium text-[#625448]">
                      Estimasi Tiba
                    </label>
                    <input
                      id={`loc-eta-${idx}`}
                      type="text"
                      value={loc.etaLabel}
                      onChange={(e) =>
                        markDirty((prev) => ({
                          ...prev,
                          locations: prev.locations.map((item, i) =>
                            i === idx ? { ...item, etaLabel: e.target.value } : item,
                          ),
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-xs text-[#2C221B]"
                    />
                  </div>
                  <div>
                    <label htmlFor={`loc-hours-${idx}`} className="block text-[11px] font-medium text-[#625448]">
                      Jam Layanan
                    </label>
                    <input
                      id={`loc-hours-${idx}`}
                      type="text"
                      value={loc.hours}
                      onChange={(e) =>
                        markDirty((prev) => ({
                          ...prev,
                          locations: prev.locations.map((item, i) =>
                            i === idx ? { ...item, hours: e.target.value } : item,
                          ),
                        }))
                      }
                      className="mt-1 h-10 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-xs text-[#2C221B]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BANNERS */}
      {subTab === 'banners' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {draft.banners.map((banner, idx) => (
            <div
              key={banner.id}
              className="space-y-3 rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4"
            >
              <div className="aspect-[16/7] w-full overflow-hidden rounded-lg border border-[#EAE0D5] bg-[#F4ECE1]">
                <img
                  src={banner.desktopImage}
                  alt={banner.alt}
                  width={640}
                  height={280}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <label htmlFor={`ban-title-${idx}`} className="block text-[11px] font-medium text-[#625448]">
                  Judul Slide
                </label>
                <input
                  id={`ban-title-${idx}`}
                  type="text"
                  value={banner.title}
                  onChange={(e) =>
                    markDirty((prev) => ({
                      ...prev,
                      banners: prev.banners.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item,
                      ),
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm font-medium text-[#2C221B]"
                />
              </div>
              <div>
                <label htmlFor={`ban-href-${idx}`} className="block text-[11px] font-medium text-[#625448]">
                  Link Tujuan (opsional)
                </label>
                <input
                  id={`ban-href-${idx}`}
                  type="text"
                  value={banner.href ?? ''}
                  placeholder="/katalog atau /servis"
                  onChange={(e) =>
                    markDirty((prev) => ({
                      ...prev,
                      banners: prev.banners.map((item, i) =>
                        i === idx ? { ...item, href: e.target.value || undefined } : item,
                      ),
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-xs text-[#2C221B]"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ARTICLES */}
      {subTab === 'articles' && (
        <div className="space-y-4">
          {draft.articles.map((article, idx) => (
            <div
              key={article.id}
              className="space-y-3 rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#F4ECE1] px-2 py-0.5 text-xs font-medium text-[#725534]">
                    {article.category}
                  </span>
                  <span className="font-mono text-xs text-[#625448]">{article.publishedAt}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    markDirty((prev) => ({
                      ...prev,
                      articles: prev.articles.filter((_, i) => i !== idx),
                    }))
                  }
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] px-3 text-xs font-medium text-[#8A2424]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
              <div>
                <label htmlFor={`art-title-${idx}`} className="block text-[11px] font-medium text-[#625448]">
                  Judul Artikel
                </label>
                <input
                  id={`art-title-${idx}`}
                  type="text"
                  value={article.title}
                  onChange={(e) =>
                    markDirty((prev) => ({
                      ...prev,
                      articles: prev.articles.map((item, i) =>
                        i === idx ? { ...item, title: e.target.value } : item,
                      ),
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm font-semibold text-[#2C221B]"
                />
              </div>
              <div>
                <label htmlFor={`art-exc-${idx}`} className="block text-[11px] font-medium text-[#625448]">
                  Ringkasan Singkat
                </label>
                <textarea
                  id={`art-exc-${idx}`}
                  rows={2}
                  value={article.excerpt}
                  onChange={(e) =>
                    markDirty((prev) => ({
                      ...prev,
                      articles: prev.articles.map((item, i) =>
                        i === idx ? { ...item, excerpt: e.target.value } : item,
                      ),
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-[#C9B49A] bg-white p-3 text-xs text-[#2C221B]"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TESTIMONIALS */}
      {subTab === 'testimonials' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#DFB985] bg-[#FCF3E6] px-4 py-3 text-xs text-[#5A4C41]">
            <strong className="text-[#7A470F]">Catatan Kejujuran Data:</strong> Entri yang bertanda{' '}
            <em>Sampel Pratinjau</em> berasal dari file bawaan repo. Ganti dengan ulasan pelanggan
            asli atau hapus sebelum tayang penuh.
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {draft.testimonials.map((t, idx) => (
              <div
                key={t.id}
                className="space-y-3 rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-[#2C221B]">{t.name}</span>
                    {t.isPreviewSample && (
                      <span className="rounded-md border border-[#DFB985] bg-[#FCF3E6] px-2 py-0.5 text-[10px] font-semibold text-[#7A470F]">
                        Sampel Pratinjau
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      markDirty((prev) => ({
                        ...prev,
                        testimonials: prev.testimonials.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label={`Hapus testimoni ${t.name}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] text-[#8A2424]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="text-xs text-[#625448]">
                  {t.city} · {t.transactionType} · {t.device}
                </p>
                <label htmlFor={`testi-quote-${idx}`} className="sr-only">
                  Kutipan testimoni {t.name}
                </label>
                <textarea
                  id={`testi-quote-${idx}`}
                  rows={3}
                  value={t.quote}
                  onChange={(e) =>
                    markDirty((prev) => ({
                      ...prev,
                      testimonials: prev.testimonials.map((item, i) =>
                        i === idx
                          ? { ...item, quote: e.target.value, isPreviewSample: false }
                          : item,
                      ),
                    }))
                  }
                  className="w-full rounded-lg border border-[#C9B49A] bg-white p-3 text-xs leading-relaxed text-[#2C221B]"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
