import { NextResponse } from 'next/server'
import { requireAdminGuard } from '@/lib/admin-auth'
import { appendLead, getLeads, saveLeads } from '@/lib/admin-store'
import { type LeadStatus } from '@/lib/admin-types'
import { evaluateOrderEscalation, normalizeIndonesianPhone } from '@/lib/jarvis-client'

export const runtime = 'nodejs'

const VALID_STATUSES: LeadStatus[] = [
  'baru',
  'dihubungi',
  'cod_dijadwalkan',
  'selesai',
  'batal',
]

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen)
}

export async function GET() {
  const denied = await requireAdminGuard()
  if (denied) return denied
  const leads = await getLeads()
  return NextResponse.json({ ok: true, leads })
}

export async function POST(request: Request) {
  const denied = await requireAdminGuard()
  if (denied) return denied

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, error: 'Format JSON tidak valid.' }, { status: 400 })
  }

  const customerName = sanitizeText(body.customerName, 100)
  const rawPhone = sanitizeText(body.customerPhone, 32)
  const normalizedPhone = normalizeIndonesianPhone(rawPhone)
  const itemTitle = sanitizeText(body.itemTitle, 160)

  if (customerName.length < 2) {
    return NextResponse.json({ ok: false, error: 'Nama pelanggan minimal 2 huruf.' }, { status: 400 })
  }
  if (normalizedPhone.length < 9) {
    return NextResponse.json({ ok: false, error: 'Nomor WhatsApp tidak valid.' }, { status: 400 })
  }
  if (!itemTitle) {
    return NextResponse.json({ ok: false, error: 'Nama unit atau keluhan servis wajib diisi.' }, { status: 400 })
  }

  const leadType =
    body.leadType === 'booking_servis' || body.leadType === 'jual_tukar_tambah'
      ? body.leadType
      : 'beli_unit'
  const quantity = Math.max(1, Math.min(999, Math.round(Number(body.quantity) || 1)))
  const unitPrice = Math.max(0, Math.min(500_000_000, Math.round(Number(body.unitPrice) || 0)))
  const totalAmount = Math.max(
    0,
    Math.min(5_000_000_000, Math.round(Number(body.totalAmount) || unitPrice * quantity)),
  )
  const isUrgent = Boolean(body.isUrgent)
  const escalation = evaluateOrderEscalation({ totalAmount, quantity, isUrgent })

  const replyText = encodeURIComponent(
    `Halo Kak ${customerName}, terima kasih sudah menghubungi BexPhone terkait ${itemTitle}.`,
  )

  const record = await appendLead({
    leadType,
    status: 'baru',
    customerName,
    customerPhone: normalizedPhone,
    itemTitle,
    itemCode: sanitizeText(body.itemCode, 40) || 'MANUAL',
    quantity,
    unitPrice,
    totalAmount,
    isUrgent,
    escalated: escalation.escalated,
    escalationReasons: escalation.reasons,
    notes: sanitizeText(body.notes, 400) || '-',
    adminNotes: sanitizeText(body.adminNotes, 400),
    replyWaUrl: `https://wa.me/${normalizedPhone}?text=${replyText}`,
    webhookState: 'manual',
    webhookDetail: 'Dicatat manual dari dashboard admin',
    submittedAt: new Date().toISOString(),
  })

  return NextResponse.json({ ok: true, lead: record }, { status: 201 })
}

export async function PATCH(request: Request) {
  const denied = await requireAdminGuard()
  if (denied) return denied

  let body: { id?: string; status?: LeadStatus; adminNotes?: string }
  try {
    body = (await request.json()) as { id?: string; status?: LeadStatus; adminNotes?: string }
  } catch {
    return NextResponse.json({ ok: false, error: 'Format JSON tidak valid.' }, { status: 400 })
  }

  if (!body.id) {
    return NextResponse.json({ ok: false, error: 'ID lead wajib disertakan.' }, { status: 400 })
  }

  const leads = await getLeads()
  const idx = leads.findIndex((item) => item.id === body.id)
  if (idx === -1) {
    return NextResponse.json({ ok: false, error: 'Lead tidak ditemukan.' }, { status: 404 })
  }

  const current = leads[idx]
  const nextStatus =
    body.status && VALID_STATUSES.includes(body.status) ? body.status : current.status
  const nextAdminNotes =
    typeof body.adminNotes === 'string'
      ? sanitizeText(body.adminNotes, 500)
      : current.adminNotes

  const updated = {
    ...current,
    status: nextStatus,
    adminNotes: nextAdminNotes,
    updatedAt: new Date().toISOString(),
  }

  leads[idx] = updated
  await saveLeads(leads)
  return NextResponse.json({ ok: true, lead: updated })
}

export async function DELETE(request: Request) {
  const denied = await requireAdminGuard()
  if (denied) return denied

  const url = new URL(request.url)
  const id = url.searchParams.get('id')?.trim()
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Parameter id wajib diisi.' }, { status: 400 })
  }

  const leads = await getLeads()
  const filtered = leads.filter((item) => item.id !== id)
  if (filtered.length === leads.length) {
    return NextResponse.json({ ok: false, error: 'Lead tidak ditemukan.' }, { status: 404 })
  }

  await saveLeads(filtered)
  return NextResponse.json({ ok: true, deletedId: id })
}
