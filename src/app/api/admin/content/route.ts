import { NextResponse } from 'next/server'
import { requireAdminGuard } from '@/lib/admin-auth'
import { getContent, saveContent } from '@/lib/admin-store'
import { type AdminContentStore } from '@/lib/admin-types'

export const runtime = 'nodejs'

export async function GET() {
  const denied = await requireAdminGuard()
  if (denied) return denied
  const content = await getContent()
  return NextResponse.json({ ok: true, content })
}

export async function PUT(request: Request) {
  const denied = await requireAdminGuard()
  if (denied) return denied

  let body: { content?: Partial<AdminContentStore> }
  try {
    body = (await request.json()) as { content?: Partial<AdminContentStore> }
  } catch {
    return NextResponse.json({ ok: false, error: 'Format JSON tidak valid.' }, { status: 400 })
  }

  const current = await getContent()
  const incoming = body.content ?? {}

  const next: AdminContentStore = {
    locations: Array.isArray(incoming.locations) ? incoming.locations : current.locations,
    banners: Array.isArray(incoming.banners) ? incoming.banners : current.banners,
    articles: Array.isArray(incoming.articles) ? incoming.articles : current.articles,
    testimonials: Array.isArray(incoming.testimonials)
      ? incoming.testimonials
      : current.testimonials,
  }

  await saveContent(next)
  return NextResponse.json({ ok: true, content: next })
}
