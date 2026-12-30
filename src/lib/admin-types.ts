import { type JarvisLeadType } from '@/lib/jarvis-client'
import { type PhoneProduct } from '@/data/products'
import { type ServiceModelPrice } from '@/data/services'
import { type CodLocationPoint } from '@/data/locations'
import { type PromoBannerSlide } from '@/data/banners'
import { type GuideArticle } from '@/data/articles'
import { type CustomerTestimonial } from '@/data/testimonials'

export type AdminTabId =
  | 'overview'
  | 'leads'
  | 'units'
  | 'services'
  | 'content'
  | 'settings'

export type LeadStatus =
  | 'baru'
  | 'dihubungi'
  | 'cod_dijadwalkan'
  | 'selesai'
  | 'batal'

export type WebhookDeliveryState = 'sent' | 'failed' | 'unconfigured' | 'manual'

export interface AdminLeadRecord {
  id: string
  leadType: JarvisLeadType
  status: LeadStatus
  customerName: string
  customerPhone: string
  itemTitle: string
  itemCode: string
  quantity: number
  unitPrice: number
  totalAmount: number
  isUrgent: boolean
  escalated: boolean
  escalationReasons: string[]
  notes: string
  adminNotes: string
  replyWaUrl: string
  webhookState: WebhookDeliveryState
  webhookDetail?: string
  submittedAt: string
  updatedAt: string
}

export interface AdminContentStore {
  locations: CodLocationPoint[]
  banners: PromoBannerSlide[]
  articles: GuideArticle[]
  testimonials: CustomerTestimonial[]
}

export interface AdminEnvStatus {
  webhookUrlConfigured: boolean
  webhookHost: string
  webhookSecretConfigured: boolean
  whatsappNumber: string
  adminPinEnabled: boolean
  storageMode: 'local-json'
  dataDirLabel: string
}

export interface AdminOverviewPayload {
  leads: AdminLeadRecord[]
  units: PhoneProduct[]
  services: ServiceModelPrice[]
  content: AdminContentStore
  env: AdminEnvStatus
}

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; badgeClass: string }
> = {
  baru: {
    label: 'Baru',
    badgeClass: 'bg-[#FCF3E6] text-[#7A470F] border-[#DFB985]',
  },
  dihubungi: {
    label: 'Dihubungi',
    badgeClass: 'bg-[#EEF5FA] text-[#1E4B6E] border-[#B4CEE3]',
  },
  cod_dijadwalkan: {
    label: 'COD Dijadwalkan',
    badgeClass: 'bg-[#F4ECE1] text-[#725534] border-[#C9B49A]',
  },
  selesai: {
    label: 'Selesai',
    badgeClass: 'bg-[#EDF7F1] text-[#1F5738] border-[#A8D5BA]',
  },
  batal: {
    label: 'Batal',
    badgeClass: 'bg-[#FDF2F2] text-[#8A2424] border-[#E3B5B5]',
  },
}

export const LEAD_TYPE_LABEL: Record<JarvisLeadType, string> = {
  beli_unit: 'Beli Unit',
  jual_tukar_tambah: 'Jual / Trade-In',
  booking_servis: 'Booking Servis',
}
