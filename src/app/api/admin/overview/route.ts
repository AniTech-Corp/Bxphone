import { NextResponse } from 'next/server'
import { requireAdminGuard } from '@/lib/admin-auth'
import { getOverviewPayload } from '@/lib/admin-store'

export const runtime = 'nodejs'

export async function GET() {
  const denied = await requireAdminGuard()
  if (denied) return denied

  try {
    const data = await getOverviewPayload()
    return NextResponse.json({ ok: true, data })
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Gagal memuat ringkasan data admin dari server.' },
      { status: 500 },
    )
  }
}
