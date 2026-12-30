'use client'

import React from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Server,
  Smartphone,
  Wrench,
} from 'lucide-react'
import { formatRupiah } from '@/config/store'
import {
  LEAD_STATUS_META,
  LEAD_TYPE_LABEL,
  type AdminOverviewPayload,
  type AdminTabId,
} from '@/lib/admin-types'

interface AdminOverviewProps {
  data: AdminOverviewPayload
  onSelectTab: (tab: AdminTabId) => void
  onOpenLead: (leadId: string) => void
}

function formatShortDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  data,
  onSelectTab,
  onOpenLead,
}) => {
  const { leads, units, services, content, env } = data

  const openLeads = leads.filter((l) => l.status !== 'selesai' && l.status !== 'batal')
  const urgentLeads = openLeads.filter((l) => l.escalated)
  const prioritizedLeads = [...openLeads]
    .sort((a, b) => {
      if (a.escalated !== b.escalated) return a.escalated ? -1 : 1
      return b.submittedAt.localeCompare(a.submittedAt)
    })
    .slice(0, 6)

  const readyUnits = units.filter((u) => u.stockStatus === 'Ready')
  const soldUnits = units.filter((u) => u.stockStatus === 'Terjual')
  const newSealUnits = readyUnits.filter((u) => u.condition === 'Baru Segel')
  const readyInventoryValue = readyUnits.reduce((sum, u) => sum + u.price, 0)

  const categoryBreakdown = ['Smartphone', 'Laptop & MacBook', 'iPad & Tablet', 'Watch & Audio'].map(
    (category) => {
      const total = units.filter((u) => u.deviceType === category).length
      const ready = readyUnits.filter((u) => u.deviceType === category).length
      return { category, total, ready }
    },
  )

  const sampleTestimonials = content.testimonials.filter((t) => t.isPreviewSample).length
  const webhookReady = env.webhookUrlConfigured && env.webhookSecretConfigured

  return (
    <div className="space-y-8">
      {/* Main Owner Decision: Antrean Lead & Eskalasi */}
      <section aria-labelledby="queue-heading" className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] xl:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE0D5] px-5 py-4">
            <div>
              <h2 id="queue-heading" className="text-base font-semibold text-[#2C221B]">
                Antrean Lead yang Perlu Ditindaklanjuti
              </h2>
              <p className="mt-0.5 text-xs text-[#625448]">
                {openLeads.length > 0
                  ? `${openLeads.length} lead aktif, ${urgentLeads.length} berstatus prioritas owner.`
                  : 'Belum ada pesanan atau booking masuk yang tercatat di server lokal ini.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('leads')}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3.5 text-xs font-semibold text-[#2C221B] hover:bg-[#EFE6DA]"
            >
              Kelola Semua Lead
            </button>
          </div>

          {prioritizedLeads.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F4ECE1] text-[#725534]">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#2C221B]">
                Belum ada lead masuk
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#625448]">
                Setiap kali pembeli mengirim form di katalog, jual/trade-in, atau booking servis,
                datanya otomatis muncul di sini. Kamu juga bisa mencatat pesanan WA secara manual.
              </p>
              <button
                type="button"
                onClick={() => onSelectTab('leads')}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#745835] px-4 text-sm font-medium text-white hover:bg-[#5E4629]"
              >
                Buka Kotak Masuk Lead
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#EFE6DA]">
              {prioritizedLeads.map((lead) => {
                const statusMeta = LEAD_STATUS_META[lead.status]
                return (
                  <div
                    key={lead.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenLead(lead.id)}
                          className="truncate text-left text-sm font-semibold text-[#2C221B] underline-offset-4 hover:text-[#725534] hover:underline"
                        >
                          {lead.customerName}
                        </button>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                        {lead.escalated && (
                          <span className="inline-flex items-center gap-1 rounded-md border border-[#E3B5B5] bg-[#FDF2F2] px-2 py-0.5 text-[11px] font-semibold text-[#8A2424]">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            <span>Prioritas</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-[#5A4C41]">
                        {LEAD_TYPE_LABEL[lead.leadType]}: {lead.quantity}x {lead.itemTitle}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#625448] tabular-nums">
                        {formatShortDateTime(lead.submittedAt)}
                        {lead.totalAmount > 0 ? ` · ${formatRupiah(lead.totalAmount)}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {lead.replyWaUrl && (
                        <a
                          href={lead.replyWaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#745835] px-3.5 text-xs font-medium text-white hover:bg-[#5E4629]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Balas WA</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => onOpenLead(lead.id)}
                        className="inline-flex min-h-[40px] items-center rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3 text-xs font-medium text-[#2C221B] hover:bg-[#EFE6DA]"
                      >
                        Detail
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right Operational Rail: Webhook Jarvis & Status Sistem */}
        <div className="space-y-4 xl:col-span-4">
          <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#2C221B]">
                  Koneksi Webhook Jarvis
                </h2>
                <p className="mt-0.5 text-xs text-[#625448]">
                  Status environment server saat ini
                </p>
              </div>
              <Server className="h-4 w-4 shrink-0 text-[#725534]" aria-hidden="true" />
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-3 py-2.5">
                <span className="text-[#5A4C41]">Status Integrasi</span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    webhookReady ? 'text-[#1F5738]' : 'text-[#7A470F]'
                  }`}
                >
                  {webhookReady ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{webhookReady ? 'Env Terisi' : 'Belum Lengkap'}</span>
                </span>
              </div>
              <div className="rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-3 py-2.5">
                <span className="block text-[#625448]">Nomor WA Admin Aktif</span>
                <span className="mt-0.5 block font-mono font-medium text-[#2C221B] tabular-nums">
                  +{env.whatsappNumber}
                </span>
              </div>
              <div className="rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-3 py-2.5">
                <span className="block text-[#625448]">Penyimpanan Admin</span>
                <span className="mt-0.5 block font-mono font-medium text-[#2C221B]">
                  {env.dataDirLabel}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#8E6E46] bg-[#FFFDF9] px-4 text-sm font-medium text-[#725534] hover:bg-[#F4ECE1]"
            >
              Uji Koneksi Webhook
            </button>
          </div>

          {sampleTestimonials > 0 && (
            <div className="rounded-xl border border-[#DFB985] bg-[#FCF3E6] p-4 text-xs text-[#7A470F]">
              <p className="font-semibold text-[#2C221B]">
                Pengingat Konten Pratinjau
              </p>
              <p className="mt-1 leading-relaxed text-[#5A4C41]">
                Saat ini ada <strong>{sampleTestimonials} testimoni contoh</strong> di data
                toko. Ganti dengan ulasan pelanggan asli sebelum publikasi penuh.
              </p>
              <button
                type="button"
                onClick={() => onSelectTab('content')}
                className="mt-2.5 inline-flex min-h-[36px] items-center rounded-md border border-[#8E6E46] bg-[#FFFDF9] px-3 font-medium text-[#725534] hover:bg-[#FAF7F2]"
              >
                Kelola Testimoni
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Derived Real Inventory Snapshot (no fabricated deltas) */}
      <section aria-labelledby="inventory-heading" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="inventory-heading" className="text-base font-semibold text-[#2C221B]">
                Komposisi Stok Unit dari Data Katalog
              </h2>
              <p className="mt-0.5 text-xs text-[#625448]">
                Dihitung langsung dari {units.length} unit tercatat ({readyUnits.length} ready,{' '}
                {soldUnits.length} terjual, {newSealUnits.length} baru segel).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('units')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3 text-xs font-medium text-[#2C221B] hover:bg-[#EFE6DA]"
            >
              <Smartphone className="h-3.5 w-3.5 text-[#725534]" aria-hidden="true" />
              <span>Edit Katalog</span>
            </button>
          </div>

          <div className="mt-5 space-y-3.5">
            {categoryBreakdown.map((row) => {
              const pct = row.total > 0 ? Math.round((row.ready / row.total) * 100) : 0
              return (
                <div key={row.category}>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="font-medium text-[#2C221B]">{row.category}</span>
                    <span className="font-mono text-xs text-[#625448] tabular-nums">
                      {row.ready} ready / {row.total} total ({pct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE6DA]">
                    <div
                      className="h-full rounded-full bg-[#745835]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAE0D5] pt-4 text-xs">
            <span className="text-[#625448]">Nilai total unit berstatus Ready</span>
            <span className="font-mono text-sm font-semibold text-[#2C221B] tabular-nums">
              {formatRupiah(readyInventoryValue)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 lg:col-span-5">
          <h2 className="text-base font-semibold text-[#2C221B]">
            Cakupan Data Toko Saat Ini
          </h2>
          <p className="mt-0.5 text-xs text-[#625448]">
            Jumlah entri aktif yang siap diedit dari dashboard.
          </p>

          <dl className="mt-4 divide-y divide-[#EFE6DA] text-sm">
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#5A4C41]">Model Tarif Servis</dt>
              <dd className="flex items-center gap-3">
                <span className="font-mono font-semibold text-[#2C221B] tabular-nums">
                  {services.length} model
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTab('services')}
                  className="text-xs font-medium text-[#725534] underline-offset-4 hover:underline"
                >
                  Ubah
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#5A4C41]">Lokasi COD &amp; Basecamp</dt>
              <dd className="flex items-center gap-3">
                <span className="font-mono font-semibold text-[#2C221B] tabular-nums">
                  {content.locations.length} area
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTab('content')}
                  className="text-xs font-medium text-[#725534] underline-offset-4 hover:underline"
                >
                  Ubah
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#5A4C41]">Slide Banner Promo</dt>
              <dd className="flex items-center gap-3">
                <span className="font-mono font-semibold text-[#2C221B] tabular-nums">
                  {content.banners.length} slide
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTab('content')}
                  className="text-xs font-medium text-[#725534] underline-offset-4 hover:underline"
                >
                  Ubah
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between py-3">
              <dt className="text-[#5A4C41]">Artikel Panduan</dt>
              <dd className="flex items-center gap-3">
                <span className="font-mono font-semibold text-[#2C221B] tabular-nums">
                  {content.articles.length} artikel
                </span>
                <button
                  type="button"
                  onClick={() => onSelectTab('content')}
                  className="text-xs font-medium text-[#725534] underline-offset-4 hover:underline"
                >
                  Ubah
                </button>
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onSelectTab('services')}
            className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2C221B] px-4 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A2E26]"
          >
            <Wrench className="h-4 w-4 text-[#E6C99E]" aria-hidden="true" />
            <span>Perbarui Tarif Servis</span>
          </button>
        </div>
      </section>
    </div>
  )
}
