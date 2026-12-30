'use client'

import React, { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Loader2,
  Send,
  ShieldCheck,
} from 'lucide-react'
import { STORE_CONTACT, STORE_NAME, formatRupiah } from '@/config/store'
import { BIG_ORDER_THRESHOLD_IDR, BULK_QTY_THRESHOLD } from '@/lib/jarvis-client'
import { type AdminEnvStatus } from '@/lib/admin-types'

interface AdminSettingsViewProps {
  env: AdminEnvStatus
  onNotify: (message: string, kind?: 'success' | 'error') => void
}

interface PingResult {
  ok: boolean
  statusCode: number
  latencyMs: number
  signaturePreview?: string
  responsePreview?: string
  error?: string
}

const ENV_TEMPLATE = `JARVIS_WEBHOOK_URL=http://187.53.140.14:8644/webhooks/bexphone
JARVIS_WEBHOOK_SECRET=ISI_SECRET_HMAC_YANG_SAMA_DENGAN_VPS
NEXT_PUBLIC_WHATSAPP_NUMBER=6285888293372
ADMIN_DASHBOARD_PIN=GANTI_PIN_RAHASIA_ADMIN`

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({
  env,
  onNotify,
}) => {
  const [testing, setTesting] = useState(false)
  const [pingResult, setPingResult] = useState<PingResult | null>(null)

  const runWebhookTest = async () => {
    setTesting(true)
    setPingResult(null)
    try {
      const res = await fetch('/api/admin/webhook-test', { method: 'POST' })
      const data = (await res.json()) as PingResult
      setPingResult(data)
      if (data.ok) {
        onNotify(`Webhook Jarvis merespons HTTP ${data.statusCode} (${data.latencyMs} ms).`)
      } else {
        onNotify(data.error || `Webhook menolak dengan HTTP ${data.statusCode}.`, 'error')
      }
    } catch {
      const failed: PingResult = {
        ok: false,
        statusCode: 0,
        latencyMs: 0,
        error: 'Gagal menghubungi endpoint internal /api/admin/webhook-test.',
      }
      setPingResult(failed)
      onNotify(failed.error!, 'error')
    } finally {
      setTesting(false)
    }
  }

  const copyEnvTemplate = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE)
      onNotify('Template .env.local berhasil disalin.')
    } catch {
      onNotify('Gagal menyalin otomatis. Salin teks dari kotak secara manual.', 'error')
    }
  }

  const statusBadge = (ok: boolean, yesLabel: string, noLabel: string) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${
        ok
          ? 'border-[#A8D5BA] bg-[#EDF7F1] text-[#1F5738]'
          : 'border-[#DFB985] bg-[#FCF3E6] text-[#7A470F]'
      }`}
    >
      {ok ? (
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span>{ok ? yesLabel : noLabel}</span>
    </span>
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Webhook Jarvis Diagnostic */}
        <section
          aria-labelledby="webhook-heading"
          className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 xl:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="webhook-heading" className="text-base font-semibold text-[#2C221B]">
                Integrasi Webhook Jarvis (HMAC SHA-256 V2)
              </h2>
              <p className="mt-0.5 text-xs text-[#625448]">
                Uji langsung pengiriman event <code className="font-mono">bexphone.admin_ping</code>{' '}
                ke VPS tanpa menyimpan data palsu ke kotak masuk pelanggan.
              </p>
            </div>
            <button
              type="button"
              disabled={testing}
              onClick={() => void runWebhookTest()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#745835] px-4 text-sm font-semibold text-white hover:bg-[#5E4629] disabled:opacity-60"
            >
              {testing ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{testing ? 'Menguji...' : 'Uji Koneksi Sekarang'}</span>
            </button>
          </div>

          <dl className="mt-5 divide-y divide-[#EFE6DA] rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-4 text-xs">
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-[#5A4C41]">JARVIS_WEBHOOK_URL</dt>
              <dd className="flex items-center gap-2">
                <span className="max-w-[260px] truncate font-mono text-[#2C221B]">
                  {env.webhookHost}
                </span>
                {statusBadge(env.webhookUrlConfigured, 'Terisi', 'Kosong')}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-[#5A4C41]">JARVIS_WEBHOOK_SECRET</dt>
              <dd>{statusBadge(env.webhookSecretConfigured, 'Terisi di server', 'Belum diset')}</dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-[#5A4C41]">ADMIN_DASHBOARD_PIN</dt>
              <dd>{statusBadge(env.adminPinEnabled, 'Terkunci (Aktif)', 'Mode Lokal (Bebas)')}</dd>
            </div>
            <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center">
              <dt className="text-[#5A4C41]">Format Tanda Tangan</dt>
              <dd className="font-mono text-[#2C221B]">
                HMAC-SHA256(&quot;timestamp.body&quot;)
              </dd>
            </div>
          </dl>

          {pingResult && (
            <div
              role="status"
              className={`mt-4 rounded-lg border p-4 text-xs ${
                pingResult.ok
                  ? 'border-[#A8D5BA] bg-[#EDF7F1] text-[#1F5738]'
                  : 'border-[#E3B5B5] bg-[#FDF2F2] text-[#8A2424]'
              }`}
            >
              <p className="font-semibold">
                {pingResult.ok
                  ? `Berhasil terhubung (HTTP ${pingResult.statusCode}, ${pingResult.latencyMs} ms)`
                  : `Gagal terhubung${pingResult.statusCode ? ` (HTTP ${pingResult.statusCode})` : ''}`}
              </p>
              {pingResult.signaturePreview && (
                <p className="mt-1 font-mono">
                  Signature V2: {pingResult.signaturePreview}
                </p>
              )}
              <p className="mt-1">
                {pingResult.error || pingResult.responsePreview}
              </p>
            </div>
          )}
        </section>

        {/* Escalation Rules Reference */}
        <section
          aria-labelledby="escalation-heading"
          className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 xl:col-span-5"
        >
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#725534]" aria-hidden="true" />
            <div>
              <h2 id="escalation-heading" className="text-base font-semibold text-[#2C221B]">
                Aturan Eskalasi Otomatis
              </h2>
              <p className="mt-0.5 text-xs text-[#625448]">
                Diambil langsung dari <code className="font-mono">src/lib/jarvis-client.ts</code>.
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-3.5 py-3">
              <p className="font-semibold text-[#2C221B]">Pesanan Bernilai Besar</p>
              <p className="mt-0.5 text-xs text-[#625448]">
                Total minimal{' '}
                <strong className="font-mono text-[#2C221B] tabular-nums">
                  {formatRupiah(BIG_ORDER_THRESHOLD_IDR)}
                </strong>{' '}
                memicu event <code className="font-mono">bexphone.urgent_lead</code>.
              </p>
            </li>
            <li className="rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-3.5 py-3">
              <p className="font-semibold text-[#2C221B]">Pesanan Borongan</p>
              <p className="mt-0.5 text-xs text-[#625448]">
                Jumlah minimal{' '}
                <strong className="font-mono text-[#2C221B] tabular-nums">
                  {BULK_QTY_THRESHOLD} unit
                </strong>{' '}
                dalam satu pesanan.
              </p>
            </li>
            <li className="rounded-lg border border-[#EAE0D5] bg-[#FAF7F2] px-3.5 py-3">
              <p className="font-semibold text-[#2C221B]">Tanda Prioritas Urgent</p>
              <p className="mt-0.5 text-xs text-[#625448]">
                Pelanggan mencentang opsi butuh cepat / COD hari ini di form order.
              </p>
            </li>
          </ul>
        </section>
      </div>

      {/* Store Config & .env.local Template */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <section
          aria-labelledby="store-info-heading"
          className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 xl:col-span-6"
        >
          <h2 id="store-info-heading" className="text-base font-semibold text-[#2C221B]">
            Konfigurasi Toko Aktif
          </h2>
          <p className="mt-0.5 text-xs text-[#625448]">
            Sumber tunggal: <code className="font-mono">src/config/store.ts</code>.
          </p>
          <dl className="mt-4 divide-y divide-[#EFE6DA] text-xs">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#625448]">Nama Toko</dt>
              <dd className="font-semibold text-[#2C221B]">{STORE_NAME}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#625448]">WhatsApp Tujuan</dt>
              <dd className="font-mono font-semibold text-[#2C221B] tabular-nums">
                +{env.whatsappNumber}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#625448]">Jam Operasional</dt>
              <dd className="text-right text-[#2C221B]">{STORE_CONTACT.hours}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[#625448]">Alamat Basecamp</dt>
              <dd className="max-w-[260px] text-right text-[#2C221B]">
                {STORE_CONTACT.basecampAddress}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="env-template-heading"
          className="rounded-xl border border-[#DFD3C3] bg-[#FFFDF9] p-5 xl:col-span-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 id="env-template-heading" className="text-base font-semibold text-[#2C221B]">
                Template <code className="font-mono text-sm">.env.local</code>
              </h2>
              <p className="mt-0.5 text-xs text-[#625448]">
                Salin ke root proyek sebelum menjalankan atau deploy ke produksi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void copyEnvTemplate()}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3 text-xs font-medium text-[#2C221B] hover:bg-[#EFE6DA]"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Salin</span>
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-[#4A3B31] bg-[#211914] p-4 font-mono text-xs leading-relaxed text-[#FAF7F2]">
            {ENV_TEMPLATE}
          </pre>
        </section>
      </div>
    </div>
  )
}
