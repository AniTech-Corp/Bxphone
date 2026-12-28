export const BIG_ORDER_THRESHOLD_IDR = 15_000_000
export const BULK_QTY_THRESHOLD = 2

export type JarvisLeadType = 'beli_unit' | 'booking_servis' | 'jual_tukar_tambah'

export interface JarvisLeadPayload {
  leadType: JarvisLeadType
  customerName: string
  customerPhone: string
  itemTitle: string
  itemCode?: string
  quantity?: number
  unitPrice?: number
  totalAmount?: number
  isUrgent?: boolean
  notes?: string
}

export interface JarvisLeadResponse {
  ok: boolean
  escalated: boolean
  reasons: string[]
  status?: string
  error?: string
}

export function evaluateOrderEscalation({
  totalAmount = 0,
  quantity = 1,
  isUrgent = false,
}: {
  totalAmount?: number
  quantity?: number
  isUrgent?: boolean
}): { escalated: boolean; reasons: string[] } {
  const reasons: string[] = []
  if (totalAmount >= BIG_ORDER_THRESHOLD_IDR) {
    reasons.push('Pesanan bernilai besar (>= Rp 15.000.000)')
  }
  if (quantity >= BULK_QTY_THRESHOLD) {
    reasons.push(`Pesanan borongan (${quantity} unit)`)
  }
  if (isUrgent) {
    reasons.push('Prioritas Urgent / Darurat')
  }
  return { escalated: reasons.length > 0, reasons }
}

export function normalizeIndonesianPhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('8')) return `62${digits}`
  return digits
}

export async function sendLeadToJarvis(payload: JarvisLeadPayload): Promise<JarvisLeadResponse> {
  const controller = new AbortController()
  // Batasi timeout agar pembukaan WhatsApp untuk pembeli tidak tertahan bila VPS sedang sibuk.
  const timer = window.setTimeout(() => controller.abort(), 5000)

  try {
    const res = await fetch('/api/jarvis-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })
    const data = (await res.json().catch(() => ({}))) as Partial<JarvisLeadResponse>
    return {
      ok: res.ok && Boolean(data.ok),
      escalated: Boolean(data.escalated),
      reasons: Array.isArray(data.reasons) ? data.reasons : [],
      status: data.status,
      error: data.error,
    }
  } catch {
    return { ok: false, escalated: false, reasons: [], error: 'Koneksi notif sedang sibuk' }
  } finally {
    window.clearTimeout(timer)
  }
}
