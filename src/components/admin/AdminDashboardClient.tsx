'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AlertCircle, Loader2, Lock, RefreshCw, X } from 'lucide-react'
import { BexPhoneLogo } from '@/components/Navbar'
import {
  type AdminLeadRecord,
  type AdminOverviewPayload,
  type AdminTabId,
} from '@/lib/admin-types'
import { AdminShell } from './AdminShell'
import { AdminOverview } from './AdminOverview'
import { AdminLeadsView } from './AdminLeadsView'
import { AdminUnitsView } from './AdminUnitsView'
import { AdminServicesView } from './AdminServicesView'
import { AdminContentView } from './AdminContentView'
import { AdminSettingsView } from './AdminSettingsView'

const TAB_META: Record<AdminTabId, { title: string; subtitle: string }> = {
  overview: {
    title: 'Ringkasan Operasional',
    subtitle: 'Antrean lead prioritas, komposisi stok nyata, dan kesiapan webhook Jarvis.',
  },
  leads: {
    title: 'Lead & Order Masuk',
    subtitle: 'Kelola pesanan unit, jual/trade-in, dan booking Home Service.',
  },
  units: {
    title: 'Katalog Unit',
    subtitle: 'Tambah, ubah harga, dan perbarui status Ready atau Terjual.',
  },
  services: {
    title: 'Tarif Servis',
    subtitle: 'Rentang biaya ganti part dan catatan teknis per model perangkat.',
  },
  content: {
    title: 'Konten & Lokasi',
    subtitle: 'Atur area COD, banner promo, artikel panduan, dan testimoni.',
  },
  settings: {
    title: 'Jarvis & Pengaturan',
    subtitle: 'Uji koneksi HMAC webhook VPS, aturan eskalasi, dan konfigurasi toko.',
  },
}

function parseTab(raw: string | null): AdminTabId {
  if (
    raw === 'leads' ||
    raw === 'units' ||
    raw === 'services' ||
    raw === 'content' ||
    raw === 'settings'
  ) {
    return raw
  }
  return 'overview'
}

export const AdminDashboardClient: React.FC = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeTab = parseTab(searchParams.get('tab'))

  const [authChecking, setAuthChecking] = useState(true)
  const [authRequired, setAuthRequired] = useState(false)
  const [authenticated, setAuthenticated] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const [pinSubmitting, setPinSubmitting] = useState(false)

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [overview, setOverview] = useState<AdminOverviewPayload | null>(null)
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null)

  const [toast, setToast] = useState<{ message: string; kind: 'success' | 'error' } | null>(null)

  const notify = useCallback((message: string, kind: 'success' | 'error' = 'success') => {
    setToast({ message, kind })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  const loadOverview = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' })
      if (res.status === 401) {
        setAuthenticated(false)
        setAuthRequired(true)
        setLoading(false)
        return
      }
      const data = (await res.json()) as {
        ok?: boolean
        data?: AdminOverviewPayload
        error?: string
      }
      if (!res.ok || !data.ok || !data.data) {
        setLoadError(data.error || 'Gagal memuat data dashboard admin.')
        return
      }
      setOverview(data.data)
    } catch {
      setLoadError('Tidak dapat terhubung ke server admin. Pastikan dev server berjalan.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/admin/auth', { cache: 'no-store' })
        const data = (await res.json()) as {
          authRequired?: boolean
          authenticated?: boolean
        }
        if (!active) return
        const required = Boolean(data.authRequired)
        const authed = Boolean(data.authenticated)
        setAuthRequired(required)
        setAuthenticated(authed)
        if (authed) {
          await loadOverview()
        } else {
          setLoading(false)
        }
      } catch {
        if (!active) return
        setLoadError('Gagal memeriksa sesi admin.')
        setLoading(false)
      } finally {
        if (active) setAuthChecking(false)
      }
    }
    void checkAuth()
    return () => {
      active = false
    }
  }, [loadOverview])

  const handleSelectTab = (tab: AdminTabId) => {
    const url = tab === 'overview' ? '/admin' : `/admin?tab=${tab}`
    router.push(url, { scroll: false })
  }

  const handleOpenLeadFromOverview = (leadId: string) => {
    setSelectedLeadId(leadId)
    handleSelectTab('leads')
  }

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pinSubmitting) return
    setPinError('')
    setPinSubmitting(true)
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput }),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setPinError(data.error || 'PIN admin salah.')
        return
      }
      setPinInput('')
      setAuthenticated(true)
      await loadOverview()
    } catch {
      setPinError('Koneksi ke server gagal saat memverifikasi PIN.')
    } finally {
      setPinSubmitting(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' })
    } finally {
      setAuthenticated(false)
      setOverview(null)
      notify('Sesi admin dikunci.')
    }
  }

  // PIN login gate when ADMIN_DASHBOARD_PIN is configured on server
  if (!authChecking && authRequired && !authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-10 text-[#2C221B]">
        <main className="w-full max-w-md rounded-2xl border border-[#DFD3C3] bg-[#FFFDF9] p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <BexPhoneLogo className="h-9 w-9 shrink-0" />
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                bex<span className="text-[#725534]">phone</span>{' '}
                <span className="font-mono text-xs font-medium uppercase tracking-wider text-[#625448]">
                  Admin
                </span>
              </h1>
              <p className="text-xs text-[#625448]">Area khusus pengelola toko</p>
            </div>
          </div>

          <form onSubmit={handlePinSubmit} className="mt-6 space-y-4">
            <div className="rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] p-3 text-xs text-[#5A4C41]">
              <Lock className="mb-1 h-4 w-4 text-[#725534]" aria-hidden="true" />
              Masukkan <code className="font-mono font-medium">ADMIN_DASHBOARD_PIN</code> untuk
              membuka data lead, stok, dan pengaturan webhook.
            </div>

            {pinError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] px-3 py-2.5 text-xs font-medium text-[#8A2424]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pinError}</span>
              </div>
            )}

            <div>
              <label htmlFor="admin-pin-input" className="block text-sm font-medium text-[#2C221B]">
                PIN Admin
              </label>
              <input
                id="admin-pin-input"
                type="password"
                autoComplete="current-password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN"
                className="mt-1.5 h-12 w-full rounded-lg border border-[#C9B49A] bg-white px-3.5 text-sm text-[#2C221B] focus:border-[#725534]"
              />
            </div>

            <button
              type="submit"
              disabled={pinSubmitting}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#2C221B] px-5 text-sm font-semibold text-[#FAF7F2] hover:bg-[#3A2E26] disabled:opacity-60"
            >
              {pinSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Masuk ke Dashboard</span>
            </button>
          </form>
        </main>
      </div>
    )
  }

  const newLeadsCount =
    overview?.leads.filter((l: AdminLeadRecord) => l.status === 'baru').length ?? 0
  const urgentLeadsCount =
    overview?.leads.filter(
      (l: AdminLeadRecord) => l.escalated && l.status !== 'selesai' && l.status !== 'batal',
    ).length ?? 0
  const readyUnitsCount =
    overview?.units.filter((u) => u.stockStatus === 'Ready').length ?? 0

  const meta = TAB_META[activeTab]

  return (
    <>
      <AdminShell
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
        newLeadsCount={newLeadsCount}
        urgentLeadsCount={urgentLeadsCount}
        readyUnitsCount={readyUnitsCount}
        authRequired={authRequired}
        onLogout={() => void handleLogout()}
        headerAction={
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadOverview()}
            aria-label="Muat ulang data admin"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3 text-sm font-medium text-[#2C221B] hover:bg-[#EFE6DA] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#725534] ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span className="hidden md:inline">Muat Ulang</span>
          </button>
        }
      >
        {loading || authChecking ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] px-6 py-16 text-center"
          >
            <Loader2 className="h-6 w-6 animate-spin text-[#725534]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[#2C221B]">
              Memuat data operasional BexPhone...
            </p>
            <p className="mt-1 text-xs text-[#625448]">
              Mengambil daftar lead, katalog unit, tarif servis, dan status webhook.
            </p>
          </div>
        ) : loadError || !overview ? (
          <div
            role="alert"
            className="rounded-xl border border-[#E3B5B5] bg-[#FDF2F2] px-6 py-10 text-center"
          >
            <AlertCircle className="mx-auto h-6 w-6 text-[#8A2424]" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-[#8A2424]">
              Gagal memuat dashboard admin
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-[#5A4C41]">
              {loadError || 'Data tidak tersedia saat ini.'}
            </p>
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#2C221B] px-4 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A2E26]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Coba Muat Ulang</span>
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <AdminOverview
                data={overview}
                onSelectTab={handleSelectTab}
                onOpenLead={handleOpenLeadFromOverview}
              />
            )}
            {activeTab === 'leads' && (
              <AdminLeadsView
                leads={overview.leads}
                selectedLeadId={selectedLeadId}
                onSelectLeadId={setSelectedLeadId}
                onLeadsChange={(next) =>
                  setOverview((prev) => (prev ? { ...prev, leads: next } : prev))
                }
                onNotify={notify}
              />
            )}
            {activeTab === 'units' && (
              <AdminUnitsView
                units={overview.units}
                onUnitsChange={(next) =>
                  setOverview((prev) => (prev ? { ...prev, units: next } : prev))
                }
                onNotify={notify}
              />
            )}
            {activeTab === 'services' && (
              <AdminServicesView
                services={overview.services}
                onServicesChange={(next) =>
                  setOverview((prev) => (prev ? { ...prev, services: next } : prev))
                }
                onNotify={notify}
              />
            )}
            {activeTab === 'content' && (
              <AdminContentView
                content={overview.content}
                onContentChange={(next) =>
                  setOverview((prev) => (prev ? { ...prev, content: next } : prev))
                }
                onNotify={notify}
              />
            )}
            {activeTab === 'settings' && (
              <AdminSettingsView env={overview.env} onNotify={notify} />
            )}
          </>
        )}
      </AdminShell>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-lg border px-4 py-3 text-xs font-medium shadow-lg ${
            toast.kind === 'error'
              ? 'border-[#E3B5B5] bg-[#FDF2F2] text-[#8A2424]'
              : 'border-[#4A3B31] bg-[#211914] text-[#FAF7F2]'
          }`}
        >
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Tutup notifikasi"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded hover:bg-black/10"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  )
}
