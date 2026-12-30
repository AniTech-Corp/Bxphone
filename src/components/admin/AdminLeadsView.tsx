'use client'

import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Download,
  Loader2,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { formatRupiah } from '@/config/store'
import {
  LEAD_STATUS_META,
  LEAD_TYPE_LABEL,
  type AdminLeadRecord,
  type LeadStatus,
} from '@/lib/admin-types'
import { type JarvisLeadType } from '@/lib/jarvis-client'

interface AdminLeadsViewProps {
  leads: AdminLeadRecord[]
  selectedLeadId: string | null
  onSelectLeadId: (id: string | null) => void
  onLeadsChange: (next: AdminLeadRecord[]) => void
  onNotify: (message: string, kind?: 'success' | 'error') => void
}

const STATUS_OPTIONS: LeadStatus[] = [
  'baru',
  'dihubungi',
  'cod_dijadwalkan',
  'selesai',
  'batal',
]

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

function escapeCsvCell(value: string | number | boolean): string {
  const s = String(value ?? '')
  return `"${s.replace(/"/g, '""')}"`
}

export const AdminLeadsView: React.FC<AdminLeadsViewProps> = ({
  leads,
  selectedLeadId,
  onSelectLeadId,
  onLeadsChange,
  onNotify,
}) => {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'semua' | JarvisLeadType>('semua')
  const [statusFilter, setStatusFilter] = useState<'semua' | LeadStatus>('semua')
  const [urgentOnly, setUrgentOnly] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Manual lead form
  const [formType, setFormType] = useState<JarvisLeadType>('beli_unit')
  const [formName, setFormName] = useState('')
  const [formPhone, setFormPhone] = useState('')
  const [formItem, setFormItem] = useState('')
  const [formCode, setFormCode] = useState('')
  const [formQty, setFormQty] = useState(1)
  const [formTotal, setFormTotal] = useState('')
  const [formUrgent, setFormUrgent] = useState(false)
  const [formNotes, setFormNotes] = useState('')
  const [formError, setFormError] = useState('')
  const [creating, setCreating] = useState(false)

  // Detail drawer note draft
  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) ?? null,
    [leads, selectedLeadId],
  )
  const [noteDraft, setNoteDraft] = useState('')

  useEffect(() => {
    setNoteDraft(selectedLead?.adminNotes ?? '')
  }, [selectedLead])

  useEffect(() => {
    if (!createOpen && !selectedLead) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (createOpen && !creating) setCreateOpen(false)
        else if (selectedLead) onSelectLeadId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [createOpen, creating, selectedLead, onSelectLeadId])

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((lead) => {
      if (typeFilter !== 'semua' && lead.leadType !== typeFilter) return false
      if (statusFilter !== 'semua' && lead.status !== statusFilter) return false
      if (urgentOnly && !lead.escalated) return false
      if (!q) return true
      return (
        lead.customerName.toLowerCase().includes(q) ||
        lead.customerPhone.toLowerCase().includes(q) ||
        lead.itemTitle.toLowerCase().includes(q) ||
        lead.itemCode.toLowerCase().includes(q) ||
        lead.notes.toLowerCase().includes(q)
      )
    })
  }, [leads, search, typeFilter, statusFilter, urgentOnly])

  const updateLead = async (
    id: string,
    patch: { status?: LeadStatus; adminNotes?: string },
  ) => {
    setSavingId(id)
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch }),
      })
      const data = (await res.json()) as { ok?: boolean; lead?: AdminLeadRecord; error?: string }
      if (!res.ok || !data.ok || !data.lead) {
        onNotify(data.error || 'Gagal memperbarui status lead.', 'error')
        return
      }
      onLeadsChange(leads.map((item) => (item.id === id ? data.lead! : item)))
      onNotify('Perubahan lead tersimpan.')
    } catch {
      onNotify('Koneksi server bermasalah saat menyimpan lead.', 'error')
    } finally {
      setSavingId(null)
    }
  }

  const deleteLead = async (id: string) => {
    const target = leads.find((l) => l.id === id)
    if (!target) return
    const ok = window.confirm(`Hapus lead atas nama "${target.customerName}"?`)
    if (!ok) return

    setDeletingId(id)
    try {
      const res = await fetch(`/api/admin/leads?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        onNotify(data.error || 'Gagal menghapus lead.', 'error')
        return
      }
      onLeadsChange(leads.filter((item) => item.id !== id))
      if (selectedLeadId === id) onSelectLeadId(null)
      onNotify('Lead dihapus dari kotak masuk.')
    } catch {
      onNotify('Koneksi server bermasalah saat menghapus lead.', 'error')
    } finally {
      setDeletingId(null)
    }
  }

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault()
    if (creating) return
    setFormError('')

    if (formName.trim().length < 2) {
      setFormError('Isi nama pelanggan minimal 2 huruf.')
      return
    }
    if (formPhone.replace(/[^0-9]/g, '').length < 9) {
      setFormError('Masukkan nomor WhatsApp aktif yang valid.')
      return
    }
    if (!formItem.trim()) {
      setFormError('Isi nama unit atau keluhan servis.')
      return
    }

    setCreating(true)
    try {
      const totalAmount = Math.max(0, Math.round(Number(formTotal) || 0))
      const res = await fetch('/api/admin/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadType: formType,
          customerName: formName.trim(),
          customerPhone: formPhone.trim(),
          itemTitle: formItem.trim(),
          itemCode: formCode.trim(),
          quantity: formQty,
          totalAmount,
          unitPrice: formQty > 0 ? Math.round(totalAmount / formQty) : totalAmount,
          isUrgent: formUrgent,
          notes: formNotes.trim(),
        }),
      })
      const data = (await res.json()) as { ok?: boolean; lead?: AdminLeadRecord; error?: string }
      if (!res.ok || !data.ok || !data.lead) {
        setFormError(data.error || 'Gagal menyimpan lead manual.')
        return
      }
      onLeadsChange([data.lead, ...leads])
      setCreateOpen(false)
      setFormName('')
      setFormPhone('')
      setFormItem('')
      setFormCode('')
      setFormQty(1)
      setFormTotal('')
      setFormUrgent(false)
      setFormNotes('')
      onNotify('Lead manual berhasil ditambahkan.')
    } catch {
      setFormError('Koneksi ke server gagal. Coba ulangi beberapa saat lagi.')
    } finally {
      setCreating(false)
    }
  }

  const exportCsv = () => {
    const header = [
      'Waktu',
      'Jenis',
      'Status',
      'Prioritas',
      'Nama',
      'WhatsApp',
      'Kode',
      'Perangkat / Layanan',
      'Qty',
      'Total (IDR)',
      'Webhook',
      'Catatan Pelanggan',
      'Catatan Admin',
    ]
    const rows = filteredLeads.map((l) => [
      l.submittedAt,
      LEAD_TYPE_LABEL[l.leadType],
      LEAD_STATUS_META[l.status].label,
      l.escalated ? 'Prioritas' : 'Reguler',
      l.customerName,
      l.customerPhone,
      l.itemCode,
      l.itemTitle,
      l.quantity,
      l.totalAmount,
      l.webhookState,
      l.notes,
      l.adminNotes,
    ])
    const csv = [header, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `bexphone-leads-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
    onNotify(`Berhasil export ${filteredLeads.length} lead ke CSV.`)
  }

  const webhookLabel = (state: AdminLeadRecord['webhookState']) => {
    if (state === 'sent') return { text: 'Terkirim', cls: 'text-[#1F5738]' }
    if (state === 'failed') return { text: 'Gagal', cls: 'text-[#8A2424]' }
    if (state === 'unconfigured') return { text: 'Belum diatur', cls: 'text-[#7A470F]' }
    return { text: 'Manual', cls: 'text-[#625448]' }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar & Filters */}
      <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor="lead-search" className="block text-xs font-medium text-[#5A4C41]">
                Cari Lead
              </label>
              <div className="relative mt-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625448]"
                  aria-hidden="true"
                />
                <input
                  id="lead-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nama, WA, unit..."
                  className="h-11 w-full rounded-lg border border-[#C9B49A] bg-white pl-9 pr-3 text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#725534]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="lead-type-filter" className="block text-xs font-medium text-[#5A4C41]">
                Jenis Lead
              </label>
              <select
                id="lead-type-filter"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as 'semua' | JarvisLeadType)}
                className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B] focus:border-[#725534]"
              >
                <option value="semua">Semua jenis</option>
                <option value="beli_unit">Beli Unit</option>
                <option value="jual_tukar_tambah">Jual / Trade-In</option>
                <option value="booking_servis">Booking Servis</option>
              </select>
            </div>

            <div>
              <label htmlFor="lead-status-filter" className="block text-xs font-medium text-[#5A4C41]">
                Status Tindak Lanjut
              </label>
              <select
                id="lead-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'semua' | LeadStatus)}
                className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B] focus:border-[#725534]"
              >
                <option value="semua">Semua status</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {LEAD_STATUS_META[st].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <label
                htmlFor="lead-urgent-only"
                className="flex h-11 w-full items-center gap-2 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3 text-sm font-medium text-[#2C221B]"
              >
                <input
                  id="lead-urgent-only"
                  type="checkbox"
                  checked={urgentOnly}
                  onChange={(e) => setUrgentOnly(e.target.checked)}
                  className="h-4 w-4 accent-[#8A2424]"
                />
                <span>Prioritas saja</span>
              </label>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportCsv}
              disabled={filteredLeads.length === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3.5 text-sm font-medium text-[#2C221B] hover:bg-[#EFE6DA] disabled:opacity-50"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#745835] px-4 text-sm font-medium text-white hover:bg-[#5E4629]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Catat Lead Manual</span>
            </button>
          </div>
        </div>
      </div>

      {/* Table or Honest Empty States */}
      <div className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9]">
        {leads.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-base font-semibold text-[#2C221B]">
              Kotak masuk lead masih kosong
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#625448]">
              Pesanan dari QuickOrderModal, form Jual/Trade-In, dan Booking Servis akan
              otomatis tercatat di sini setelah dikirim pengunjung.
            </p>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#745835] px-4 text-sm font-medium text-white hover:bg-[#5E4629]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Catat Lead dari WhatsApp / Walk-in</span>
            </button>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-[#2C221B]">
              Tidak ada lead yang cocok dengan filter
            </p>
            <p className="mt-1 text-xs text-[#625448]">
              Coba hapus kata kunci pencarian atau ubah pilihan jenis/status lead.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setTypeFilter('semua')
                setStatusFilter('semua')
                setUrgentOnly(false)
              }}
              className="mt-4 inline-flex min-h-[44px] items-center rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-4 text-sm font-medium text-[#2C221B] hover:bg-[#EFE6DA]"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#DFD3C3] bg-[#F4ECE1] text-xs font-semibold text-[#5A4C41]">
                  <th className="px-4 py-3">Pelanggan</th>
                  <th className="px-4 py-3">Perangkat / Kebutuhan</th>
                  <th className="px-4 py-3">Estimasi</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Webhook</th>
                  <th className="px-4 py-3 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE6DA]">
                {filteredLeads.map((lead) => {
                  const wh = webhookLabel(lead.webhookState)
                  return (
                    <tr key={lead.id} className="hover:bg-[#FAF7F2]">
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectLeadId(lead.id)}
                            className="font-semibold text-[#2C221B] underline-offset-4 hover:text-[#725534] hover:underline"
                          >
                            {lead.customerName}
                          </button>
                          {lead.escalated && (
                            <span className="inline-flex items-center gap-0.5 rounded border border-[#E3B5B5] bg-[#FDF2F2] px-1.5 py-0.5 text-[10px] font-semibold text-[#8A2424]">
                              <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                              <span>Urgent</span>
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-xs text-[#625448] tabular-nums">
                          {lead.customerPhone}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#625448]">
                          {formatDateTime(lead.submittedAt)}
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <p className="font-medium text-[#2C221B]">
                          {lead.quantity}x {lead.itemTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-[#625448]">
                          {LEAD_TYPE_LABEL[lead.leadType]} ·{' '}
                          <span className="font-mono">{lead.itemCode}</span>
                        </p>
                      </td>

                      <td className="px-4 py-3.5 align-top font-mono text-xs font-medium text-[#2C221B] tabular-nums">
                        {lead.totalAmount > 0 ? formatRupiah(lead.totalAmount) : 'Taksiran'}
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <label htmlFor={`status-${lead.id}`} className="sr-only">
                          Ubah status lead {lead.customerName}
                        </label>
                        <select
                          id={`status-${lead.id}`}
                          value={lead.status}
                          disabled={savingId === lead.id}
                          onChange={(e) =>
                            void updateLead(lead.id, { status: e.target.value as LeadStatus })
                          }
                          className={`min-h-[38px] rounded-md border px-2.5 text-xs font-semibold ${LEAD_STATUS_META[lead.status].badgeClass}`}
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st} className="bg-white text-[#2C221B]">
                              {LEAD_STATUS_META[st].label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <span className={`text-xs font-semibold ${wh.cls}`}>{wh.text}</span>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex items-center justify-end gap-1.5">
                          {lead.replyWaUrl && (
                            <a
                              href={lead.replyWaUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Balas WhatsApp ${lead.customerName}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#745835] text-white hover:bg-[#5E4629]"
                            >
                              <MessageCircle className="h-4 w-4" aria-hidden="true" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => void deleteLead(lead.id)}
                            disabled={deletingId === lead.id}
                            aria-label={`Hapus lead ${lead.customerName}`}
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

      {/* Lead Detail Drawer */}
      {selectedLead && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lead-detail-title"
          onClick={() => onSelectLeadId(null)}
          className="fixed inset-0 z-50 flex justify-end bg-[#211914]/50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-[#DFD3C3] bg-[#FFFDF9] shadow-xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EAE0D5] px-5 py-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#725534]">
                  {LEAD_TYPE_LABEL[selectedLead.leadType]} ·{' '}
                  <span className="font-mono">{selectedLead.itemCode}</span>
                </p>
                <h2 id="lead-detail-title" className="truncate text-lg font-semibold text-[#2C221B]">
                  {selectedLead.customerName}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectLeadId(null)}
                aria-label="Tutup detail lead"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#C9B49A] text-[#5A4C41] hover:bg-[#FAF7F2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
              {selectedLead.escalated && (
                <div className="rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] px-4 py-3 text-xs text-[#8A2424]">
                  <p className="font-semibold">Lead Prioritas / Eskalasi Owner</p>
                  <p className="mt-1">
                    {selectedLead.escalationReasons.join(' · ') || 'Ditandai Urgent.'}
                  </p>
                </div>
              )}

              <dl className="divide-y divide-[#EFE6DA] rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-4 text-xs">
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#625448]">Nomor WhatsApp</dt>
                  <dd className="font-mono font-medium text-[#2C221B]">
                    {selectedLead.customerPhone}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#625448]">Perangkat / Layanan</dt>
                  <dd className="text-right font-medium text-[#2C221B]">
                    {selectedLead.quantity}x {selectedLead.itemTitle}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#625448]">Estimasi Total</dt>
                  <dd className="font-mono font-semibold text-[#2C221B] tabular-nums">
                    {selectedLead.totalAmount > 0
                      ? formatRupiah(selectedLead.totalAmount)
                      : 'Taksiran awal'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3 py-2.5">
                  <dt className="text-[#625448]">Status Webhook</dt>
                  <dd className="text-right font-medium text-[#2C221B]">
                    {webhookLabel(selectedLead.webhookState).text}
                    {selectedLead.webhookDetail && (
                      <span className="mt-0.5 block text-[11px] font-normal text-[#625448]">
                        {selectedLead.webhookDetail}
                      </span>
                    )}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-[#625448]">Catatan Pelanggan</dt>
                  <dd className="mt-1 leading-relaxed text-[#2C221B]">{selectedLead.notes}</dd>
                </div>
              </dl>

              <div>
                <label
                  htmlFor="detail-lead-status"
                  className="block text-xs font-semibold text-[#2C221B]"
                >
                  Status Tindak Lanjut
                </label>
                <select
                  id="detail-lead-status"
                  value={selectedLead.status}
                  onChange={(e) =>
                    void updateLead(selectedLead.id, { status: e.target.value as LeadStatus })
                  }
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                >
                  {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {LEAD_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="detail-admin-notes"
                  className="block text-xs font-semibold text-[#2C221B]"
                >
                  Catatan Internal Tim / Jadwal COD
                </label>
                <textarea
                  id="detail-admin-notes"
                  rows={4}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Catat hasil negosiasi, lokasi COD, atau nama teknisi..."
                  className="mt-1.5 w-full rounded-lg border border-[#C9B49A] bg-white p-3 text-sm text-[#2C221B] placeholder-[#625448]/70 focus:border-[#725534]"
                />
                <button
                  type="button"
                  disabled={savingId === selectedLead.id}
                  onClick={() =>
                    void updateLead(selectedLead.id, { adminNotes: noteDraft })
                  }
                  className="mt-2 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#2C221B] px-4 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A2E26] disabled:opacity-60"
                >
                  {savingId === selectedLead.id ? 'Menyimpan...' : 'Simpan Catatan'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-[#EAE0D5] p-4">
              {selectedLead.replyWaUrl && (
                <a
                  href={selectedLead.replyWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#745835] px-4 text-sm font-semibold text-white hover:bg-[#5E4629]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Balas di WhatsApp</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => void deleteLead(selectedLead.id)}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] px-4 text-sm font-medium text-[#8A2424] hover:bg-[#F9E1E1]"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Lead Modal */}
      {createOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manual-lead-title"
          onClick={() => {
            if (!creating) setCreateOpen(false)
          }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#211914]/55 p-0 sm:items-center sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-[#DFD3C3] bg-[#FFFDF9] shadow-xl sm:rounded-2xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-[#EAE0D5] bg-[#FFFDF9] px-5 py-4">
              <h2 id="manual-lead-title" className="text-base font-semibold text-[#2C221B]">
                Catat Lead Manual
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                disabled={creating}
                aria-label="Tutup form lead manual"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#C9B49A] text-[#5A4C41] hover:bg-[#FAF7F2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-4 p-5">
              {formError && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#8A2424]"
                >
                  {formError}
                </div>
              )}

              <div>
                <label htmlFor="ml-type" className="block text-xs font-semibold text-[#2C221B]">
                  Jenis Transaksi
                </label>
                <select
                  id="ml-type"
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as JarvisLeadType)}
                  className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                >
                  <option value="beli_unit">Beli Unit</option>
                  <option value="jual_tukar_tambah">Jual / Trade-In</option>
                  <option value="booking_servis">Booking Servis</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ml-name" className="block text-xs font-semibold text-[#2C221B]">
                    Nama Pelanggan
                  </label>
                  <input
                    id="ml-name"
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Nama pembeli"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="ml-phone" className="block text-xs font-semibold text-[#2C221B]">
                    Nomor WhatsApp
                  </label>
                  <input
                    id="ml-phone"
                    type="tel"
                    required
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="ml-item" className="block text-xs font-semibold text-[#2C221B]">
                    Unit / Kebutuhan Servis
                  </label>
                  <input
                    id="ml-item"
                    type="text"
                    required
                    value={formItem}
                    onChange={(e) => setFormItem(e.target.value)}
                    placeholder="Contoh: iPhone 15 128 GB Pink"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="ml-code" className="block text-xs font-semibold text-[#2C221B]">
                    Kode (opsional)
                  </label>
                  <input
                    id="ml-code"
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="NEW-01"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="ml-qty" className="block text-xs font-semibold text-[#2C221B]">
                    Jumlah Unit
                  </label>
                  <input
                    id="ml-qty"
                    type="number"
                    min={1}
                    max={99}
                    value={formQty}
                    onChange={(e) => setFormQty(Math.max(1, Number(e.target.value) || 1))}
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
                <div>
                  <label htmlFor="ml-total" className="block text-xs font-semibold text-[#2C221B]">
                    Estimasi Total (Rp)
                  </label>
                  <input
                    id="ml-total"
                    type="number"
                    min={0}
                    step={50000}
                    value={formTotal}
                    onChange={(e) => setFormTotal(e.target.value)}
                    placeholder="0"
                    className="mt-1 h-11 w-full rounded-lg border border-[#C9B49A] bg-white px-3 font-mono text-sm text-[#2C221B]"
                  />
                </div>
              </div>

              <label
                htmlFor="ml-urgent"
                className="flex min-h-[44px] items-center gap-2.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3.5 text-sm font-medium text-[#2C221B]"
              >
                <input
                  id="ml-urgent"
                  type="checkbox"
                  checked={formUrgent}
                  onChange={(e) => setFormUrgent(e.target.checked)}
                  className="h-4 w-4 accent-[#8A2424]"
                />
                <span>Tandai sebagai Urgent / Prioritas</span>
              </label>

              <div>
                <label htmlFor="ml-notes" className="block text-xs font-semibold text-[#2C221B]">
                  Catatan / Lokasi COD
                </label>
                <textarea
                  id="ml-notes"
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Area COD, jam janji temu, atau keterangan minus"
                  className="mt-1 w-full rounded-lg border border-[#C9B49A] bg-white p-3 text-sm text-[#2C221B]"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  disabled={creating}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#C9B49A] bg-white px-4 text-sm font-medium text-[#2C221B]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#745835] px-5 text-sm font-semibold text-white hover:bg-[#5E4629] disabled:opacity-60"
                >
                  {creating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>Simpan Lead</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
