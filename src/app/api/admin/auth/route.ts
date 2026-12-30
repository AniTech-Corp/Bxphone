import { NextResponse } from 'next/server'
import {
  attachSessionCookie,
  clearSessionCookie,
  isAdminAuthRequired,
  isAuthenticatedAdmin,
  verifyPinInput,
} from '@/lib/admin-auth'

export const runtime = 'nodejs'

export async function GET() {
  const authRequired = isAdminAuthRequired()
  const authenticated = await isAuthenticatedAdmin()
  return NextResponse.json({ ok: true, authRequired, authenticated })
}

export async function POST(request: Request) {
  let body: { pin?: string }
  try {
    body = (await request.json()) as { pin?: string }
  } catch {
    return NextResponse.json({ ok: false, error: 'Body JSON tidak valid.' }, { status: 400 })
  }

  if (!isAdminAuthRequired()) {
    return NextResponse.json({ ok: true, authRequired: false, authenticated: true })
  }

  const candidate = typeof body.pin === 'string' ? body.pin : ''
  if (!candidate.trim()) {
    return NextResponse.json({ ok: false, error: 'Masukkan PIN admin terlebih dahulu.' }, { status: 400 })
  }

  if (!verifyPinInput(candidate)) {
    return NextResponse.json({ ok: false, error: 'PIN admin tidak sesuai.' }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true, authRequired: true, authenticated: true })
  return attachSessionCookie(res)
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false })
  return clearSessionCookie(res)
}
