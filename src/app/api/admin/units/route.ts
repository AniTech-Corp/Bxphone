import { NextResponse } from 'next/server'
import { requireAdminGuard } from '@/lib/admin-auth'
import { getUnits, saveUnits } from '@/lib/admin-store'
import {
  ALL_BRANDS,
  DEVICE_CATEGORIES,
  PHONE_SERIES_CATEGORIES,
  type PhoneProduct,
} from '@/data/products'

export const runtime = 'nodejs'

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLen)
}

function validateNewUnit(body: Record<string, unknown>, existingId?: string): PhoneProduct | string {
  const code = sanitizeText(body.code, 24).toUpperCase()
  const model = sanitizeText(body.model, 120)
  const storage = sanitizeText(body.storage, 40)
  const color = sanitizeText(body.color, 40)
  const price = Math.round(Number(body.price))

  if (!code) return 'Kode unit wajib diisi (contoh: IP15-01).'
  if (!model) return 'Nama model unit wajib diisi.'
  if (!storage) return 'Kapasitas penyimpanan wajib diisi.'
  if (!Number.isFinite(price) || price <= 0) return 'Harga harus berupa angka lebih dari 0.'

  const deviceType = DEVICE_CATEGORIES.includes(body.deviceType as PhoneProduct['deviceType'])
    ? (body.deviceType as PhoneProduct['deviceType'])
    : 'Smartphone'
  const brand = ALL_BRANDS.includes(body.brand as PhoneProduct['brand'])
    ? (body.brand as PhoneProduct['brand'])
    : 'Apple'
  const seriesCategory = PHONE_SERIES_CATEGORIES.includes(
    body.seriesCategory as PhoneProduct['seriesCategory'],
  )
    ? (body.seriesCategory as PhoneProduct['seriesCategory'])
    : 'iPhone 15 Series'

  const regionStatus: PhoneProduct['regionStatus'] =
    body.regionStatus === 'Ex-Inter All Op' ||
    body.regionStatus === 'Resmi SEIN' ||
    body.regionStatus === 'Resmi ID'
      ? body.regionStatus
      : 'Ex-iBox'

  const condition: PhoneProduct['condition'] =
    body.condition === 'Baru Segel' ? 'Baru Segel' : 'Bekas Terkurasi'

  const stockStatus: PhoneProduct['stockStatus'] =
    body.stockStatus === 'Terjual' ? 'Terjual' : 'Ready'

  const grade: PhoneProduct['grade'] =
    body.grade === 'Mulus' || body.grade === 'Good' ? body.grade : 'Like New'

  const completeness: PhoneProduct['completeness'] =
    body.completeness === 'Fullset OEM' || body.completeness === 'Unit Only (Batangan)'
      ? body.completeness
      : 'Fullset Ori'

  const batteryRaw = Math.round(Number(body.batteryHealth))
  const batteryHealth = Number.isFinite(batteryRaw) ? Math.max(0, Math.min(100, batteryRaw)) : 100

  const safeNotes = Array.isArray(body.honestNotes)
    ? body.honestNotes.map((n) => sanitizeText(n, 240)).filter(Boolean)
    : []

  const idSlug =
    existingId ||
    `${code}-${model}`
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60)

  const originalPriceNum = Number(body.originalPrice)

  return {
    id: idSlug || `unit-${Date.now()}`,
    code,
    deviceType,
    brand,
    seriesCategory,
    cameraStyle:
      body.cameraStyle === 'iphone-dual' ||
      body.cameraStyle === 'samsung-s' ||
      body.cameraStyle === 'samsung-flip'
        ? body.cameraStyle
        : 'iphone-pro',
    model,
    storage,
    color: color || 'Default',
    colorHex: sanitizeText(body.colorHex, 9) || '#2C221B',
    regionStatus,
    condition,
    batteryHealth,
    completeness,
    threeUToolsStatus: sanitizeText(body.threeUToolsStatus, 120) || 'Dicek saat COD',
    price,
    originalPrice:
      Number.isFinite(originalPriceNum) && originalPriceNum > price ? Math.round(originalPriceNum) : undefined,
    stockStatus,
    grade,
    popularRank: Number.isFinite(Number(body.popularRank)) ? Math.round(Number(body.popularRank)) : undefined,
    isExampleUnit: Boolean(body.isExampleUnit),
    imageUrl: sanitizeText(body.imageUrl, 200) || undefined,
    listedAt: sanitizeText(body.listedAt, 20) || new Date().toISOString().slice(0, 10),
    warrantyLabel: sanitizeText(body.warrantyLabel, 100) || 'Garansi Toko 30 Hari',
    conditionScore: sanitizeText(body.conditionScore, 60) || (condition === 'Baru Segel' ? '100% Baru Segel' : 'Grade Mulus'),
    honestNotes: safeNotes.length > 0 ? safeNotes : ['Dicek fisik dan fungsi bersama saat COD.'],
    highlights: Array.isArray(body.highlights)
      ? body.highlights.map((h) => sanitizeText(h, 80)).filter(Boolean)
      : [regionStatus, completeness],
    galleryLabels: Array.isArray(body.galleryLabels)
      ? body.galleryLabels.map((g) => sanitizeText(g, 80)).filter(Boolean)
      : ['Tampak Depan', 'Tampak Belakang'],
  }
}

export async function GET() {
  const denied = await requireAdminGuard()
  if (denied) return denied
  const units = await getUnits()
  return NextResponse.json({ ok: true, units })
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

  const parsed = validateNewUnit(body)
  if (typeof parsed === 'string') {
    return NextResponse.json({ ok: false, error: parsed }, { status: 400 })
  }

  const units = await getUnits()
  if (units.some((u) => u.code.toUpperCase() === parsed.code.toUpperCase())) {
    return NextResponse.json(
      { ok: false, error: `Kode unit "${parsed.code}" sudah dipakai unit lain.` },
      { status: 409 },
    )
  }

  const next = [parsed, ...units]
  await saveUnits(next)
  return NextResponse.json({ ok: true, unit: parsed }, { status: 201 })
}

export async function PATCH(request: Request) {
  const denied = await requireAdminGuard()
  if (denied) return denied

  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ ok: false, error: 'Format JSON tidak valid.' }, { status: 400 })
  }

  const id = sanitizeText(body.id, 100)
  if (!id) {
    return NextResponse.json({ ok: false, error: 'ID unit wajib diisi.' }, { status: 400 })
  }

  const units = await getUnits()
  const idx = units.findIndex((u) => u.id === id)
  if (idx === -1) {
    return NextResponse.json({ ok: false, error: 'Unit tidak ditemukan.' }, { status: 404 })
  }

  const merged = { ...units[idx], ...body }
  const parsed = validateNewUnit(merged, id)
  if (typeof parsed === 'string') {
    return NextResponse.json({ ok: false, error: parsed }, { status: 400 })
  }

  units[idx] = parsed
  await saveUnits(units)
  return NextResponse.json({ ok: true, unit: parsed })
}

export async function DELETE(request: Request) {
  const denied = await requireAdminGuard()
  if (denied) return denied

  const url = new URL(request.url)
  const id = url.searchParams.get('id')?.trim()
  if (!id) {
    return NextResponse.json({ ok: false, error: 'Parameter id wajib diisi.' }, { status: 400 })
  }

  const units = await getUnits()
  const filtered = units.filter((u) => u.id !== id)
  if (filtered.length === units.length) {
    return NextResponse.json({ ok: false, error: 'Unit tidak ditemukan.' }, { status: 404 })
  }

  await saveUnits(filtered)
  return NextResponse.json({ ok: true, deletedId: id })
}
