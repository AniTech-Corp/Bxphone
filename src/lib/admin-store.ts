import fs from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import { PHONE_PRODUCTS, type PhoneProduct } from '@/data/products'
import { SERVICE_PRICING, type ServiceModelPrice } from '@/data/services'
import { COD_LOCATIONS } from '@/data/locations'
import { HERO_PROMO_BANNERS } from '@/data/banners'
import { GUIDE_ARTICLES } from '@/data/articles'
import { CUSTOMER_TESTIMONIALS } from '@/data/testimonials'
import { WHATSAPP_NUMBER } from '@/config/store'
import { isAdminAuthRequired } from '@/lib/admin-auth'
import {
  type AdminContentStore,
  type AdminEnvStatus,
  type AdminLeadRecord,
  type AdminOverviewPayload,
} from '@/lib/admin-types'

const DATA_DIR = path.join(process.cwd(), '.data')
const LEADS_FILE = path.join(DATA_DIR, 'leads.json')
const UNITS_FILE = path.join(DATA_DIR, 'units.json')
const SERVICES_FILE = path.join(DATA_DIR, 'services.json')
const CONTENT_FILE = path.join(DATA_DIR, 'content.json')

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true })
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, 'utf8')
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

async function writeJsonAtomic<T>(filePath: string, value: T): Promise<void> {
  await ensureDataDir()
  const tmpPath = `${filePath}.${crypto.randomBytes(4).toString('hex')}.tmp`
  await fs.writeFile(tmpPath, JSON.stringify(value, null, 2), 'utf8')
  await fs.rename(tmpPath, filePath)
}

export async function getLeads(): Promise<AdminLeadRecord[]> {
  return readJsonFile<AdminLeadRecord[]>(LEADS_FILE, [])
}

export async function saveLeads(leads: AdminLeadRecord[]): Promise<void> {
  await writeJsonAtomic(LEADS_FILE, leads)
}

export async function appendLead(
  input: Omit<AdminLeadRecord, 'id' | 'updatedAt'>,
): Promise<AdminLeadRecord> {
  const existing = await getLeads()
  const record: AdminLeadRecord = {
    ...input,
    id: `lead-${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`,
    updatedAt: new Date().toISOString(),
  }
  const next = [record, ...existing].slice(0, 500)
  await saveLeads(next)
  return record
}

export async function getUnits(): Promise<PhoneProduct[]> {
  const stored = await readJsonFile<PhoneProduct[] | null>(UNITS_FILE, null)
  if (Array.isArray(stored)) return stored
  return PHONE_PRODUCTS.map((item) => ({ ...item }))
}

export async function saveUnits(units: PhoneProduct[]): Promise<void> {
  await writeJsonAtomic(UNITS_FILE, units)
}

export async function getServices(): Promise<ServiceModelPrice[]> {
  const stored = await readJsonFile<ServiceModelPrice[] | null>(SERVICES_FILE, null)
  if (Array.isArray(stored)) return stored
  return SERVICE_PRICING.map((item) => ({
    ...item,
    prices: { ...item.prices },
  }))
}

export async function saveServices(services: ServiceModelPrice[]): Promise<void> {
  await writeJsonAtomic(SERVICES_FILE, services)
}

export function getDefaultContent(): AdminContentStore {
  return {
    locations: COD_LOCATIONS.map((item) => ({ ...item })),
    banners: HERO_PROMO_BANNERS.map((item) => ({ ...item })),
    articles: GUIDE_ARTICLES.map((item) => ({
      ...item,
      sections: item.sections.map((s) => ({ ...s })),
    })),
    testimonials: CUSTOMER_TESTIMONIALS.map((item) => ({ ...item })),
  }
}

export async function getContent(): Promise<AdminContentStore> {
  const stored = await readJsonFile<AdminContentStore | null>(CONTENT_FILE, null)
  if (stored && Array.isArray(stored.locations) && Array.isArray(stored.banners)) {
    return stored
  }
  return getDefaultContent()
}

export async function saveContent(content: AdminContentStore): Promise<void> {
  await writeJsonAtomic(CONTENT_FILE, content)
}

export function getEnvStatus(): AdminEnvStatus {
  const rawUrl = (process.env.JARVIS_WEBHOOK_URL ?? '').trim()
  let webhookHost = 'Belum diatur'
  if (rawUrl) {
    try {
      const parsed = new URL(rawUrl)
      webhookHost = `${parsed.protocol}//${parsed.host}${parsed.pathname}`
    } catch {
      webhookHost = 'Format URL tidak valid'
    }
  }
  return {
    webhookUrlConfigured: Boolean(rawUrl),
    webhookHost,
    webhookSecretConfigured: Boolean((process.env.JARVIS_WEBHOOK_SECRET ?? '').trim()),
    whatsappNumber: WHATSAPP_NUMBER,
    adminPinEnabled: isAdminAuthRequired(),
    storageMode: 'local-json',
    dataDirLabel: '.data/ (JSON lokal)',
  }
}

export async function getOverviewPayload(): Promise<AdminOverviewPayload> {
  const [leads, units, services, content] = await Promise.all([
    getLeads(),
    getUnits(),
    getServices(),
    getContent(),
  ])
  return {
    leads,
    units,
    services,
    content,
    env: getEnvStatus(),
  }
}
