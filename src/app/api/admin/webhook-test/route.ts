import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import { requireAdminGuard } from '@/lib/admin-auth'

export const runtime = 'nodejs'

export async function POST() {
  const denied = await requireAdminGuard()
  if (denied) return denied

  const webhookUrl = (process.env.JARVIS_WEBHOOK_URL ?? '').trim()
  const webhookSecret = (process.env.JARVIS_WEBHOOK_SECRET ?? '').trim()

  if (!webhookUrl || !webhookSecret) {
    return NextResponse.json(
      {
        ok: false,
        statusCode: 0,
        latencyMs: 0,
        error: 'JARVIS_WEBHOOK_URL atau JARVIS_WEBHOOK_SECRET belum diisi di .env.local server.',
      },
      { status: 503 },
    )
  }

  const payload = {
    event_type: 'bexphone.admin_ping',
    site: 'BexPhone',
    lead_type: 'admin_ping',
    note: 'Pengujian koneksi HMAC V2 dari dashboard admin BexPhone',
    submitted_at: new Date().toISOString(),
  }

  const rawJson = JSON.stringify(payload)
  const timestamp = Math.floor(Date.now() / 1000).toString()
  const signature = crypto
    .createHmac('sha256', webhookSecret)
    .update(`${timestamp}.${rawJson}`, 'utf8')
    .digest('hex')

  const startedAt = Date.now()
  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Timestamp': timestamp,
        'X-Webhook-Signature-V2': signature,
      },
      body: rawJson,
      signal: AbortSignal.timeout(7000),
    })

    const latencyMs = Date.now() - startedAt
    const bodyText = await upstream.text().catch(() => '')

    return NextResponse.json({
      ok: upstream.ok,
      statusCode: upstream.status,
      latencyMs,
      signaturePreview: `${signature.slice(0, 12)}...`,
      responsePreview: bodyText.slice(0, 200) || (upstream.ok ? 'OK' : 'Tanpa isi respon'),
    })
  } catch (err) {
    const latencyMs = Date.now() - startedAt
    const message =
      err instanceof Error ? err.message : 'Gagal menghubungi endpoint webhook Jarvis.'
    return NextResponse.json(
      {
        ok: false,
        statusCode: 0,
        latencyMs,
        signaturePreview: `${signature.slice(0, 12)}...`,
        error: message,
      },
      { status: 504 },
    )
  }
}
