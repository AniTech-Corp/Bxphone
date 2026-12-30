import crypto from 'node:crypto'
import { NextResponse } from 'next/server'
import {
  evaluateOrderEscalation,
  normalizeIndonesianPhone,
  type JarvisLeadPayload,
} from '@/lib/jarvis-client'
import { appendLead } from '@/lib/admin-store'

export const runtime = 'nodejs'

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen)
}

function sanitizePositiveInt(value: unknown, fallback: number, maxVal: number): number {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) return fallback
  return Math.min(Math.round(parsed), maxVal)
}

async function safeRecordLead(params: Parameters<typeof appendLead>[0]): Promise<void> {
  try {
    await appendLead(params)
  } catch {
    // Penyimpanan lokal bersifat opsional agar tidak pernah menghambat respon WA pelanggan.
  }
}

export async function POST(request: Request) {
  let body: Partial<JarvisLeadPayload>
  try {
    body = (await request.json()) as Partial<JarvisLeadPayload>
  } catch {
    return NextResponse.json({ ok: false, error: 'Body JSON tidak valid' }, { status: 400 })
  }

  const leadType =
    body.leadType === 'booking_servis' || body.leadType === 'jual_tukar_tambah'
      ? body.leadType
      : 'beli_unit'
  const customerName = sanitizeText(body.customerName, 100) || 'Calon Pembeli'
  const rawPhone = sanitizeText(body.customerPhone, 32)
  const normalizedPhone = normalizeIndonesianPhone(rawPhone)
  const itemTitle = sanitizeText(body.itemTitle, 160) || 'Unit HP BexPhone'
  const itemCode = sanitizeText(body.itemCode, 40) || '-'
  const quantity = Math.max(1, sanitizePositiveInt(body.quantity, 1, 999))
  const unitPrice = sanitizePositiveInt(body.unitPrice, 0, 500_000_000)
  const totalAmount = sanitizePositiveInt(body.totalAmount, unitPrice * quantity, 5_000_000_000)
  const isUrgent = Boolean(body.isUrgent)
  const notes = sanitizeText(body.notes, 400) || '-'
  const submittedAt = new Date().toISOString()

  const escalation = evaluateOrderEscalation({ totalAmount, quantity, isUrgent })

  const replyText = encodeURIComponent(
    `Halo Kak ${customerName}, terima kasih sudah menghubungi BexPhone terkait ${quantity}x ${itemTitle}. Ada yang bisa kami bantu proses sekarang?`,
  )
  const replyWaUrl = normalizedPhone ? `https://wa.me/${normalizedPhone}?text=${replyText}` : ''

  const webhookUrl = (process.env.JARVIS_WEBHOOK_URL ?? '').trim()
  const webhookSecret = (process.env.JARVIS_WEBHOOK_SECRET ?? '').trim()

  if (!webhookUrl || !webhookSecret) {
    await safeRecordLead({
      leadType,
      status: 'baru',
      customerName,
      customerPhone: normalizedPhone || rawPhone || '-',
      itemTitle,
      itemCode,
      quantity,
      unitPrice,
      totalAmount,
      isUrgent,
      escalated: escalation.escalated,
      escalationReasons: escalation.reasons,
      notes,
      adminNotes: '',
      replyWaUrl,
      webhookState: 'unconfigured',
      webhookDetail: 'Env webhook Jarvis belum diatur di server',
      submittedAt,
    })

    return NextResponse.json(
      {
        ok: false,
        escalated: escalation.escalated,
        reasons: escalation.reasons,
        error: 'JARVIS_WEBHOOK_URL atau JARVIS_WEBHOOK_SECRET belum diatur di server',
      },
      { status: 503 },
    )
  }

  const webhookPayload = {
    event_type: escalation.escalated ? 'bexphone.urgent_lead' : `bexphone.${leadType}`,
    site: 'BexPhone',
    lead_type: leadType,
    customer_name: customerName,
    customer_phone: normalizedPhone || rawPhone || '-',
    item_title: itemTitle,
    item_code: itemCode,
    quantity,
    unit_price: unitPrice,
    total_amount: totalAmount,
    is_urgent: isUrgent,
    notes,
    reply_wa_url: replyWaUrl || '-',
    submitted_at: submittedAt,
  }

  const rawJson = JSON.stringify(webhookPayload)
  const timestamp = Math.floor(Date.now() / 1000).toString()
  // Hermes generic HMAC V2 menandatangani "<timestamp>.<body>" sebagai hex lowercase tanpa prefix sha256=.
  const signature = crypto
    .createHmac('sha256', webhookSecret)
    .update(`${timestamp}.${rawJson}`, 'utf8')
    .digest('hex')

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Webhook-Timestamp': timestamp,
        'X-Webhook-Signature-V2': signature,
      },
      body: rawJson,
      signal: AbortSignal.timeout(8000),
    })

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => '')
      await safeRecordLead({
        leadType,
        status: 'baru',
        customerName,
        customerPhone: normalizedPhone || rawPhone || '-',
        itemTitle,
        itemCode,
        quantity,
        unitPrice,
        totalAmount,
        isUrgent,
        escalated: escalation.escalated,
        escalationReasons: escalation.reasons,
        notes,
        adminNotes: '',
        replyWaUrl,
        webhookState: 'failed',
        webhookDetail: `HTTP ${upstream.status}${errText ? `: ${errText.slice(0, 80)}` : ''}`,
        submittedAt,
      })

      return NextResponse.json(
        {
          ok: false,
          escalated: escalation.escalated,
          reasons: escalation.reasons,
          status: `upstream_${upstream.status}`,
          error: errText.slice(0, 160) || 'Gateway Jarvis menolak permintaan',
        },
        { status: 502 },
      )
    }

    const upstreamData = (await upstream.json().catch(() => ({}))) as { status?: string }
    const statusLabel = upstreamData.status ?? 'accepted'
    await safeRecordLead({
      leadType,
      status: 'baru',
      customerName,
      customerPhone: normalizedPhone || rawPhone || '-',
      itemTitle,
      itemCode,
      quantity,
      unitPrice,
      totalAmount,
      isUrgent,
      escalated: escalation.escalated,
      escalationReasons: escalation.reasons,
      notes,
      adminNotes: '',
      replyWaUrl,
      webhookState: 'sent',
      webhookDetail: `HTTP ${upstream.status} (${statusLabel})`,
      submittedAt,
    })

    return NextResponse.json({
      ok: true,
      escalated: escalation.escalated,
      reasons: escalation.reasons,
      status: statusLabel,
    })
  } catch {
    await safeRecordLead({
      leadType,
      status: 'baru',
      customerName,
      customerPhone: normalizedPhone || rawPhone || '-',
      itemTitle,
      itemCode,
      quantity,
      unitPrice,
      totalAmount,
      isUrgent,
      escalated: escalation.escalated,
      escalationReasons: escalation.reasons,
      notes,
      adminNotes: '',
      replyWaUrl,
      webhookState: 'failed',
      webhookDetail: 'Timeout / tidak dapat menghubungi VPS Jarvis',
      submittedAt,
    })

    return NextResponse.json(
      {
        ok: false,
        escalated: escalation.escalated,
        reasons: escalation.reasons,
        error: 'Tidak dapat menghubungi webhook Jarvis di VPS',
      },
      { status: 504 },
    )
  }
}
