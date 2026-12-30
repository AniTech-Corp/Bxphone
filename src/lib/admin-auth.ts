import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export const ADMIN_COOKIE_NAME = 'bexphone_admin_session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12 // 12 jam

export function getAdminPin(): string {
  return (process.env.ADMIN_DASHBOARD_PIN ?? '').trim()
}

export function isAdminAuthRequired(): boolean {
  return getAdminPin().length > 0
}

function getSigningSecret(): string {
  const pin = getAdminPin()
  const webhookSecret = (process.env.JARVIS_WEBHOOK_SECRET ?? '').trim()
  return crypto
    .createHash('sha256')
    .update(`bexphone-admin:${pin}:${webhookSecret}`, 'utf8')
    .digest('hex')
}

export function verifyPinInput(candidate: string): boolean {
  const expected = getAdminPin()
  if (!expected) return true
  const a = Buffer.from(candidate.trim(), 'utf8')
  const b = Buffer.from(expected, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function createSessionToken(): string {
  const issuedAt = Math.floor(Date.now() / 1000).toString()
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(issuedAt, 'utf8')
    .digest('hex')
  return `${issuedAt}.${sig}`
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!isAdminAuthRequired()) return true
  if (!token) return false
  const parts = token.split('.')
  if (parts.length !== 2) return false
  const [issuedAtRaw, providedSig] = parts
  const issuedAt = Number(issuedAtRaw)
  if (!Number.isFinite(issuedAt)) return false
  const age = Math.floor(Date.now() / 1000) - issuedAt
  if (age < 0 || age > SESSION_MAX_AGE_SECONDS) return false

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(issuedAtRaw, 'utf8')
    .digest('hex')

  const a = Buffer.from(providedSig, 'utf8')
  const b = Buffer.from(expectedSig, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function isAuthenticatedAdmin(): Promise<boolean> {
  if (!isAdminAuthRequired()) return true
  const store = await cookies()
  const token = store.get(ADMIN_COOKIE_NAME)?.value
  return verifySessionToken(token)
}

export async function requireAdminGuard(): Promise<NextResponse | null> {
  const ok = await isAuthenticatedAdmin()
  if (ok) return null
  return NextResponse.json(
    { ok: false, error: 'Sesi admin belum aktif. Masukkan PIN admin terlebih dahulu.' },
    { status: 401 },
  )
}

export function attachSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(ADMIN_COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
  return response
}

export function clearSessionCookie(response: NextResponse): NextResponse {
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  return response
}
