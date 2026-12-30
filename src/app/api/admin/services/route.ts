import { NextResponse } from 'next/server'
import { requireAdminGuard } from '@/lib/admin-auth'
import { getServices, saveServices } from '@/lib/admin-store'
import { type ServiceModelPrice } from '@/data/services'

export const runtime = 'nodejs'

export async function GET() {
  const denied = await requireAdminGuard()
  if (denied) return denied
  const services = await getServices()
  return NextResponse.json({ ok: true, services })
}

export async function PUT(request: Request) {
  const denied = await requireAdminGuard()
  if (denied) return denied

  let body: { services?: ServiceModelPrice[] }
  try {
    body = (await request.json()) as { services?: ServiceModelPrice[] }
  } catch {
    return NextResponse.json({ ok: false, error: 'Format JSON tidak valid.' }, { status: 400 })
  }

  if (!Array.isArray(body.services) || body.services.length === 0) {
    return NextResponse.json({ ok: false, error: 'Daftar tarif servis tidak boleh kosong.' }, { status: 400 })
  }

  const cleaned: ServiceModelPrice[] = body.services.map((entry) => ({
    model: String(entry.model ?? '').trim().slice(0, 100),
    brand: entry.brand,
    prices: {
      battery: {
        min: Math.max(0, Math.round(Number(entry.prices?.battery?.min) || 0)),
        max: Math.max(0, Math.round(Number(entry.prices?.battery?.max) || 0)),
        ...(entry.prices?.battery?.note ? { note: String(entry.prices.battery.note).trim().slice(0, 140) } : {}),
      },
      lcd: {
        min: Math.max(0, Math.round(Number(entry.prices?.lcd?.min) || 0)),
        max: Math.max(0, Math.round(Number(entry.prices?.lcd?.max) || 0)),
        ...(entry.prices?.lcd?.note ? { note: String(entry.prices.lcd.note).trim().slice(0, 140) } : {}),
      },
      backdoor: {
        min: Math.max(0, Math.round(Number(entry.prices?.backdoor?.min) || 0)),
        max: Math.max(0, Math.round(Number(entry.prices?.backdoor?.max) || 0)),
        ...(entry.prices?.backdoor?.note ? { note: String(entry.prices.backdoor.note).trim().slice(0, 140) } : {}),
      },
      charging_port: {
        min: Math.max(0, Math.round(Number(entry.prices?.charging_port?.min) || 0)),
        max: Math.max(0, Math.round(Number(entry.prices?.charging_port?.max) || 0)),
        ...(entry.prices?.charging_port?.note
          ? { note: String(entry.prices.charging_port.note).trim().slice(0, 140) }
          : {}),
      },
      motherboard_check: {
        min: Math.max(0, Math.round(Number(entry.prices?.motherboard_check?.min) || 0)),
        max: Math.max(0, Math.round(Number(entry.prices?.motherboard_check?.max) || 0)),
        ...(entry.prices?.motherboard_check?.note
          ? { note: String(entry.prices.motherboard_check.note).trim().slice(0, 140) }
          : {}),
      },
    },
  }))

  await saveServices(cleaned)
  return NextResponse.json({ ok: true, services: cleaned })
}
