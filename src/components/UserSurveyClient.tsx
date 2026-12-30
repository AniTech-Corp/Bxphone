'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Check, ChevronRight, Loader2, MessageCircle } from 'lucide-react'
import { PHONE_PRODUCTS } from '@/data/products'
import { JABODETABEK_AREAS } from '@/data/services'
import {
  SELL_BRANDS,
  SELL_MODELS,
  findDeviceImage,
  getMaujualOtherIssues,
  getRegionOptions,
  getStorageOptions,
  type SellCategory,
} from '@/data/sell-devices'
import { STORE_NAME, buildWhatsAppUrl, formatRupiah } from '@/config/store'
import { normalizeIndonesianPhone, sendLeadToJarvis } from '@/lib/jarvis-client'

type IntentType = 'Jual Langsung (Cash Out)' | 'Tukar Tambah Unit'
type MethodType = 'COD Jemput' | 'Datang ke Basecamp Bekasi'

const CATEGORIES: SellCategory[] = [
  'Smartphone',
  'Tablet & iPad',
  'Laptop & MacBook',
  'Smartwatch',
  'Earbuds',
  'Game Console',
]

const BODY_OPTIONS = ['Mulus', '1 - 3 goresan', 'Lebih dari 3 goresan', 'Retak atau penyok']
const SCREEN_OPTIONS = ['Mulus', 'Goresan Halus', 'Retak']
const DISPLAY_OPTIONS = ['Mulus', 'Berbayang', 'Dead-Pixels atau Cacat Warna']
const BATTERY_CONDITION_OPTIONS = ['Baterai Original Apple', 'Bukan Baterai Original']
const BATTERY_HEALTH_OPTIONS = ['91 - 100%', '86 - 90%', '81 - 85%', '80% atau kurang']
const BOX_OPTIONS = ['Lengkap dengan Box', 'Unit saja']

function normalizeCategory(raw: string | null): SellCategory {
  if (!raw) return 'Smartphone'
  const lower = raw.toLowerCase()
  if (lower.includes('tablet') || lower.includes('ipad')) return 'Tablet & iPad'
  if (lower.includes('laptop') || lower.includes('macbook')) return 'Laptop & MacBook'
  if (lower.includes('watch')) return 'Smartwatch'
  if (lower.includes('earbud') || lower.includes('audio') || lower.includes('airpods')) {
    return 'Earbuds'
  }
  if (lower.includes('console') || lower.includes('game')) return 'Game Console'
  return 'Smartphone'
}

export const UserSurveyClient: React.FC = () => {
  const searchParams = useSearchParams()
  const readyUnits = useMemo(
    () => PHONE_PRODUCTS.filter((u) => u.stockStatus === 'Ready'),
    [],
  )

  const [category, setCategory] = useState<SellCategory>('Smartphone')
  const [brand, setBrand] = useState('Apple')
  const [model, setModel] = useState('')
  const [customModel, setCustomModel] = useState('')
  const [storage, setStorage] = useState('128 GB')
  const [customStorage, setCustomStorage] = useState('')
  const [region, setRegion] = useState('Ex-iBox / Resmi Indonesia')

  // Maujual exact survey fields
  const [isDead, setIsDead] = useState(false)
  const [bodyCondition, setBodyCondition] = useState(BODY_OPTIONS[0])
  const [screenCondition, setScreenCondition] = useState(SCREEN_OPTIONS[0])
  const [displayCondition, setDisplayCondition] = useState(DISPLAY_OPTIONS[0])
  const [batteryCondition, setBatteryCondition] = useState(BATTERY_CONDITION_OPTIONS[0])
  const [batteryHealth, setBatteryHealth] = useState(BATTERY_HEALTH_OPTIONS[0])
  const [boxAvailability, setBoxAvailability] = useState(BOX_OPTIONS[0])

  const [hasOtherIssue, setHasOtherIssue] = useState<'no' | 'yes'>('no')
  const [selectedIssues, setSelectedIssues] = useState<string[]>([])
  const [otherNote, setOtherNote] = useState('')

  // Transaction & Contact
  const [intent, setIntent] = useState<IntentType>('Jual Langsung (Cash Out)')
  const [targetUnitId, setTargetUnitId] = useState(readyUnits[0]?.id ?? '')
  const [method, setMethod] = useState<MethodType>('COD Jemput')
  const [area, setArea] = useState<string>(JABODETABEK_AREAS[0])
  const [postalCode, setPostalCode] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [agreeEstimate, setAgreeEstimate] = useState(false)

  const [errorMsg, setErrorMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedWaUrl, setSubmittedWaUrl] = useState<string | null>(null)
  const [apiWarning, setApiWarning] = useState(false)

  const hasQueryModel = Boolean(searchParams.get('model')?.trim())

  useEffect(() => {
    const qDevice = normalizeCategory(searchParams.get('device'))
    const qBrand = searchParams.get('brand')?.trim()
    const qModel = searchParams.get('model')?.trim()
    const qPower = searchParams.get('power')
    const qMode = searchParams.get('mode')
    const qTarget = searchParams.get('target')

    setCategory(qDevice)
    if (qBrand) setBrand(qBrand)
    if (qModel) {
      setModel(qModel)
      setCustomModel(qModel)
    }
    const defaultStorages = getStorageOptions(qDevice)
    setStorage(defaultStorages[1] ?? defaultStorages[0])
    const defaultRegions = getRegionOptions(qBrand || 'Apple', qDevice)
    setRegion(defaultRegions[0])

    if (qPower === 'dead') {
      setIsDead(true)
    }
    if (qMode === 'trade-in' || qTarget) {
      setIntent('Tukar Tambah Unit')
    }
    if (qTarget) {
      const match = readyUnits.find(
        (u) => u.id === qTarget || u.code.toLowerCase() === qTarget.toLowerCase(),
      )
      if (match) setTargetUnitId(match.id)
    }
  }, [searchParams, readyUnits])

  const storageOptions = useMemo(() => getStorageOptions(category), [category])
  const regionOptions = useMemo(() => getRegionOptions(brand, category), [brand, category])
  const issueOptions = useMemo(() => getMaujualOtherIssues(brand, category), [brand, category])
  const modelsForSelection = useMemo(
    () =>
      SELL_MODELS.filter(
        (item) =>
          item.category === category &&
          (brand === 'Lainnya' || item.brand.toLowerCase() === brand.toLowerCase()),
      ),
    [category, brand],
  )

  useEffect(() => {
    if (!storageOptions.includes(storage)) {
      setStorage(storageOptions[0])
    }
  }, [storageOptions, storage])

  useEffect(() => {
    if (!regionOptions.includes(region)) {
      setRegion(regionOptions[0])
    }
  }, [regionOptions, region])

  const isApplePhone = brand.toLowerCase() === 'apple' && category === 'Smartphone'
  const showBatteryHealth = category === 'Smartphone' || category === 'Tablet & iPad'
  const showDisplayScreen = category !== 'Earbuds'

  const resolvedModel = model === '__manual__' ? customModel.trim() : model.trim() || customModel.trim()
  const resolvedStorage = storage === 'Lainnya' ? customStorage.trim() || 'Lainnya' : storage
  const deviceImage = findDeviceImage(brand, resolvedModel, category)
  const targetUnit = readyUnits.find((u) => u.id === targetUnitId)

  const toggleIssue = (id: string) => {
    setSelectedIssues((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    if (!resolvedModel) {
      setErrorMsg('Pilih atau masukkan model perangkat kamu terlebih dahulu.')
      return
    }
    if (storage === 'Lainnya' && !customStorage.trim()) {
      setErrorMsg('Tuliskan kapasitas penyimpanan perangkat kamu.')
      return
    }
    if (!customerName.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.')
      return
    }
    const cleanPhone = normalizeIndonesianPhone(customerPhone)
    if (cleanPhone.length < 9) {
      setErrorMsg('Masukkan nomor WhatsApp aktif yang valid.')
      return
    }
    if (!agreeEstimate) {
      setErrorMsg('Centang persetujuan estimasi kondisi untuk melanjutkan.')
      return
    }

    setIsSubmitting(true)
    setApiWarning(false)

    const issueSummary = isDead
      ? 'Perangkat Mati Total'
      : hasOtherIssue === 'no'
        ? 'Tidak ada masalah fungsi lain'
        : selectedIssues.length > 0
          ? issueOptions
              .filter((o) => selectedIssues.includes(o.id))
              .map((o) => o.title)
              .join(', ')
          : 'Ada masalah lain (lihat catatan)'

    const targetLine =
      intent === 'Tukar Tambah Unit' && targetUnit
        ? `• Unit Pengganti: ${targetUnit.code} ${targetUnit.model} ${targetUnit.storage} (${formatRupiah(targetUnit.price)})\n`
        : ''

    const message =
      `Halo ${STORE_NAME}, saya baru mengisi survei kondisi gadget:\n` +
      `• Tujuan: ${intent}\n` +
      targetLine +
      `• Perangkat: ${resolvedModel} (${category})\n` +
      `• Merek: ${brand}\n` +
      `• Kapasitas: ${resolvedStorage}\n` +
      `• Status Region: ${region}\n` +
      `• Status Nyala: ${isDead ? 'Mati Total' : 'Menyala'}\n` +
      `• Kondisi Body: ${bodyCondition}\n` +
      (showDisplayScreen
        ? `• Kondisi Layar: ${screenCondition}\n• Kondisi LED/LCD: ${displayCondition}\n`
        : '') +
      (isApplePhone ? `• Kondisi Baterai: ${batteryCondition}\n` : '') +
      (showBatteryHealth ? `• Battery Health: ${batteryHealth}\n` : '') +
      `• Kelengkapan: ${boxAvailability}\n` +
      `• Masalah Fungsi Lain: ${issueSummary}\n` +
      `• Catatan Tambahan: ${otherNote.trim() || '-'}\n` +
      `• Metode: ${method}\n` +
      `• Area: ${area}${postalCode.trim() ? ` (${postalCode.trim()})` : ''}\n` +
      `• Nama: ${customerName.trim()}\n` +
      `• No. WhatsApp: ${cleanPhone}\n\n` +
      `Mohon kirimkan estimasi penawaran untuk perangkat saya.`

    const waUrl = buildWhatsAppUrl(message)

    const result = await sendLeadToJarvis({
      leadType: 'jual_tukar_tambah',
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      itemTitle: `${intent}: ${resolvedModel} ${resolvedStorage} (${region})`,
      itemCode: targetUnit && intent === 'Tukar Tambah Unit' ? targetUnit.code : 'SURVEY',
      quantity: 1,
      unitPrice: intent === 'Tukar Tambah Unit' && targetUnit ? targetUnit.price : 0,
      totalAmount: intent === 'Tukar Tambah Unit' && targetUnit ? targetUnit.price : 0,
      isUrgent: false,
      notes: [
        `Body: ${bodyCondition}`,
        showDisplayScreen ? `Layar: ${screenCondition}` : '',
        showDisplayScreen ? `LCD: ${displayCondition}` : '',
        isApplePhone ? `Baterai: ${batteryCondition}` : '',
        showBatteryHealth ? `BH: ${batteryHealth}` : '',
        `Kelengkapan: ${boxAvailability}`,
        `Masalah lain: ${issueSummary}`,
        otherNote.trim() ? `Catatan: ${otherNote.trim()}` : '',
        `Metode: ${method} (${area}${postalCode.trim() ? `, ${postalCode.trim()}` : ''})`,
      ]
        .filter(Boolean)
        .join(' | '),
    })

    if (!result.ok) {
      setApiWarning(true)
    }

    setSubmittedWaUrl(waUrl)
    setIsSubmitting(false)
    window.open(waUrl, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="bg-[#FAF7F2] pb-16 pt-6 text-[#2C221B] sm:pb-24 sm:pt-8">
      <div className="mj-container">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-[#625448] sm:mb-6">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-[#2C221B]">
                Halaman Utama
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[#B9A489]" />
            </li>
            <li>
              <Link href="/jual-hp" className="hover:text-[#2C221B]">
                Jual Gadget
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-[#B9A489]" />
            </li>
            <li aria-current="page" className="font-medium text-[#2C221B]">
              Survei Kondisi
            </li>
          </ol>
        </nav>

        {/* Hero */}
        <header className="mb-8 max-w-2xl">
          <h1 className="font-editorial text-[clamp(1.6rem,3.2vw,2.35rem)] font-semibold leading-[1.18] text-[#2C221B]">
            Lengkapi informasi Mengenai Gadgetmu
          </h1>
          <p className="mt-1.5 text-sm text-[#5A4C41] sm:text-base">
            Tidak Sampai 5 Menit, kamu Langsung Dapat Penawaran lewat WhatsApp
          </p>
        </header>

        {submittedWaUrl ? (
          <div className="mx-auto max-w-2xl rounded-xl border border-[#E2D8CA] bg-[#FFFDF9] p-6 sm:p-8">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#F4ECE1] text-[#725534]">
              <Check className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="font-editorial mt-4 text-xl font-semibold text-[#2C221B] sm:text-2xl">
              Survei kondisi berhasil dikirim
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5A4C41]">
              Tim {STORE_NAME} akan memeriksa jawabanmu dan membalas estimasi harga sesuai kondisi
              asli melalui WhatsApp.
            </p>
            {apiWarning && (
              <p className="mt-3 rounded-lg bg-[#F4ECE1]/70 px-3.5 py-2.5 text-xs text-[#725534]">
                Antrean otomatis sedang sibuk. Silakan klik tombol Buka WhatsApp di bawah agar
                ringkasan survei langsung masuk ke admin.
              </p>
            )}

            <dl className="mt-6 divide-y divide-[#EAE0D5] border-y border-[#EAE0D5] text-sm">
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#625448]">Perangkat</dt>
                <dd className="text-right font-semibold text-[#2C221B]">{resolvedModel}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#625448]">Kapasitas &amp; Region</dt>
                <dd className="text-right text-[#2C221B]">
                  {resolvedStorage} · {region}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#625448]">Body &amp; Layar</dt>
                <dd className="text-right text-[#2C221B]">
                  {isDead ? 'Mati Total' : `${bodyCondition} · ${screenCondition}`}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#625448]">Kelengkapan</dt>
                <dd className="text-right text-[#2C221B]">{boxAvailability}</dd>
              </div>
              <div className="flex justify-between gap-4 py-3">
                <dt className="text-[#625448]">Tujuan &amp; Metode</dt>
                <dd className="text-right text-[#2C221B]">
                  {intent} · {method}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={submittedWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#2C221B] px-7 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A2E26]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Buka WhatsApp</span>
              </a>
              <Link
                href="/jual-hp"
                className="inline-flex min-h-[48px] items-center px-4 text-sm font-medium text-[#2C221B] underline decoration-[#B9A489] underline-offset-4 hover:text-[#725534]"
              >
                Cek perangkat lain
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Sidebar: Selected Device Summary / Picker */}
            <aside className="lg:col-span-4">
              <div className="rounded-xl border border-[#E2D8CA] bg-[#FFFDF9] p-5 lg:sticky lg:top-24 sm:p-6">
                {hasQueryModel ? (
                  <div className="text-center">
                    <div className="mx-auto flex aspect-square w-40 items-center justify-center rounded-lg bg-[#F4ECE1]/50 p-3">
                      <img
                        src={deviceImage}
                        alt={resolvedModel}
                        width={160}
                        height={160}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <p className="mt-4 text-base font-semibold text-[#2C221B]">{resolvedModel}</p>
                    <p className="mt-1 text-xs text-[#625448]">
                      {brand} · {category} · {resolvedStorage}
                    </p>
                    <Link
                      href="/jual-hp"
                      className="mt-4 inline-flex min-h-[40px] items-center text-xs font-semibold text-[#725534] underline decoration-[#C9B49A] underline-offset-4 hover:text-[#2C221B]"
                    >
                      Ganti model perangkat
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-base font-semibold text-[#2C221B]">
                        Pilih Model Gadget kamu
                      </h2>
                      <p className="mt-0.5 text-xs text-[#625448]">
                        Pilih kategori, merek, dan model Device-mu.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="sv-pick-cat"
                        className="block text-xs font-semibold text-[#2C221B]"
                      >
                        Apa kategori Device-mu?
                      </label>
                      <select
                        id="sv-pick-cat"
                        value={category}
                        onChange={(e) => {
                          setCategory(e.target.value as SellCategory)
                          setModel('')
                        }}
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sv-pick-brand"
                        className="block text-xs font-semibold text-[#2C221B]"
                      >
                        Apa merek Device-mu?
                      </label>
                      <select
                        id="sv-pick-brand"
                        value={brand}
                        onChange={(e) => {
                          setBrand(e.target.value)
                          setModel('')
                        }}
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                      >
                        {SELL_BRANDS.map((b) => (
                          <option key={b.name} value={b.name}>
                            {b.name}
                          </option>
                        ))}
                        <option value="Lainnya">Lainnya</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sv-pick-model"
                        className="block text-xs font-semibold text-[#2C221B]"
                      >
                        Apa model Device-mu?
                      </label>
                      {modelsForSelection.length > 0 ? (
                        <select
                          id="sv-pick-model"
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                        >
                          <option value="">Pilih model gadget</option>
                          {modelsForSelection.map((m) => (
                            <option key={m.id} value={m.model}>
                              {m.model}
                            </option>
                          ))}
                          <option value="__manual__">Model lain (ketik manual)</option>
                        </select>
                      ) : (
                        <input
                          id="sv-pick-model"
                          type="text"
                          value={customModel}
                          onChange={(e) => setCustomModel(e.target.value)}
                          placeholder="Ketik model perangkat"
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B] placeholder-[#625448]/70"
                        />
                      )}
                      {model === '__manual__' && (
                        <input
                          type="text"
                          aria-label="Ketik model perangkat secara manual"
                          value={customModel}
                          onChange={(e) => setCustomModel(e.target.value)}
                          placeholder="Ketik model perangkat"
                          className="mt-2 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B] placeholder-[#625448]/70"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* Storage & Region quick selectors inside sidebar */}
                <div className="mt-5 space-y-4 border-t border-[#EAE0D5] pt-5">
                  <div>
                    <label
                      htmlFor="sv-storage"
                      className="block text-xs font-semibold text-[#2C221B]"
                    >
                      Berapa kapasitas penyimpanan?
                    </label>
                    <select
                      id="sv-storage"
                      value={storage}
                      onChange={(e) => setStorage(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                    >
                      {storageOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    {storage === 'Lainnya' && (
                      <input
                        type="text"
                        aria-label="Tulis kapasitas penyimpanan"
                        value={customStorage}
                        onChange={(e) => setCustomStorage(e.target.value)}
                        placeholder="Contoh: 12/512 GB"
                        className="mt-2 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                      />
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sv-region"
                      className="block text-xs font-semibold text-[#2C221B]"
                    >
                      Status Garansi / Region
                    </label>
                    <select
                      id="sv-region"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                    >
                      {regionOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </aside>

            {/* Right Survey Form: Exact Maujual Question Groups */}
            <div className="space-y-6 lg:col-span-8">
              {/* Group 1: Informasi Mengenai Gadgetmu */}
              <section className="rounded-xl border border-[#E2D8CA] bg-[#FFFDF9] p-5 sm:p-7">
                <h2 className="text-lg font-semibold text-[#2C221B]">
                  Informasi Mengenai Gadgetmu
                </h2>
                <p className="mt-1 text-sm text-[#625448]">
                  Ceritakan kepada kami mengenai kondisi gadgetmu
                </p>

                <div className="mt-6 space-y-6">
                  {/* Power status toggle (helpful when coming from Mati Total) */}
                  <fieldset>
                    <legend className="text-sm font-semibold text-[#2C221B]">
                      Apakah perangkat masih bisa menyala?
                    </legend>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:max-w-md">
                      {[
                        { val: false, label: 'Ya, bisa menyala' },
                        { val: true, label: 'Mati Total' },
                      ].map((opt) => {
                        const active = isDead === opt.val
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setIsDead(opt.val)}
                            className={`min-h-[46px] rounded-lg border px-4 text-sm font-medium transition-colors ${
                              active
                                ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>

                  {/* Body Condition */}
                  <fieldset>
                    <legend className="text-sm font-semibold text-[#2C221B]">
                      Bagaimana kondisi body perangkat kamu?
                    </legend>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                      {BODY_OPTIONS.map((opt) => {
                        const active = bodyCondition === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setBodyCondition(opt)}
                            className={`min-h-[48px] rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors sm:text-sm ${
                              active
                                ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                            }`}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>

                  {/* Screen Condition */}
                  {showDisplayScreen && (
                    <fieldset>
                      <legend className="text-sm font-semibold text-[#2C221B]">
                        Bagaimana kondisi layar perangkat kamu?
                      </legend>
                      <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                        {SCREEN_OPTIONS.map((opt) => {
                          const active = screenCondition === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setScreenCondition(opt)}
                              className={`min-h-[48px] rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors sm:text-sm ${
                                active
                                  ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                  : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    </fieldset>
                  )}

                  {/* LED/LCD Display Condition */}
                  {showDisplayScreen && (
                    <fieldset>
                      <legend className="text-sm font-semibold text-[#2C221B]">
                        Bagaimana kondisi layar LED/LCD kamu?
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {DISPLAY_OPTIONS.map((opt) => {
                          const active = displayCondition === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setDisplayCondition(opt)}
                              className={`min-h-[48px] rounded-lg border px-3 py-2 text-center text-xs font-medium transition-colors sm:text-sm ${
                                active
                                  ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                  : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    </fieldset>
                  )}

                  {/* iPhone Only: Battery Originality */}
                  {isApplePhone && (
                    <fieldset>
                      <legend className="text-sm font-semibold text-[#2C221B]">
                        Kondisi Baterai{' '}
                        <span className="font-normal text-[#625448]">(Khusus iPhone)</span>
                      </legend>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {BATTERY_CONDITION_OPTIONS.map((opt) => {
                          const active = batteryCondition === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setBatteryCondition(opt)}
                              className={`min-h-[48px] rounded-lg border px-4 py-2 text-center text-sm font-medium transition-colors ${
                                active
                                  ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                  : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    </fieldset>
                  )}

                  {/* Battery Health */}
                  {showBatteryHealth && (
                    <fieldset>
                      <legend className="text-sm font-semibold text-[#2C221B]">
                        Kapasitas Maksimum Baterai (Battery Health)
                      </legend>
                      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {BATTERY_HEALTH_OPTIONS.map((opt) => {
                          const active = batteryHealth === opt
                          return (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={active}
                              onClick={() => setBatteryHealth(opt)}
                              className={`min-h-[48px] rounded-lg border px-3 py-2 text-center text-xs font-medium tabular-nums transition-colors sm:text-sm ${
                                active
                                  ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                  : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                              }`}
                            >
                              {opt}
                            </button>
                          )
                        })}
                      </div>
                    </fieldset>
                  )}

                  {/* Box Availability */}
                  <fieldset>
                    <legend className="text-sm font-semibold text-[#2C221B]">
                      Bagaimana kelengkapan unit?
                    </legend>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:max-w-md">
                      {BOX_OPTIONS.map((opt) => {
                        const active = boxAvailability === opt
                        return (
                          <button
                            key={opt}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setBoxAvailability(opt)}
                            className={`min-h-[48px] rounded-lg border px-4 py-2 text-center text-sm font-medium transition-colors ${
                              active
                                ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                                : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                            }`}
                          >
                            {opt}
                          </button>
                        )
                      })}
                    </div>
                  </fieldset>
                </div>
              </section>

              {/* Group 2: Apakah Ada Masalah Fungsi Lain? */}
              <section className="rounded-xl border border-[#E2D8CA] bg-[#FFFDF9] p-5 sm:p-7">
                <h2 className="text-lg font-semibold text-[#2C221B]">
                  Apakah Ada Masalah Fungsi Lain?
                </h2>
                <p className="mt-1 text-sm text-[#625448]">
                  Ceritakan kepada kami mengenai kondisi gadgetmu
                </p>

                <div className="mt-5 grid max-w-sm grid-cols-2 gap-3">
                  {[
                    { val: 'no' as const, label: 'Tidak' },
                    { val: 'yes' as const, label: 'Ya' },
                  ].map((opt) => {
                    const active = hasOtherIssue === opt.val
                    return (
                      <label
                        key={opt.val}
                        className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-lg border px-4 text-sm font-medium transition-colors ${
                          active
                            ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                            : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="other_issue"
                          value={opt.val}
                          checked={active}
                          onChange={() => setHasOtherIssue(opt.val)}
                          className="sr-only"
                        />
                        <span>{opt.label}</span>
                      </label>
                    )
                  })}
                </div>

                {hasOtherIssue === 'yes' && (
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {issueOptions.map((item) => {
                      const checked = selectedIssues.includes(item.id)
                      return (
                        <label
                          key={item.id}
                          className={`flex min-h-[52px] cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 text-sm transition-colors ${
                            checked
                              ? 'border-[#725534] bg-[#F4ECE1]/70 text-[#2C221B]'
                              : 'border-[#E2D8CA] bg-[#FAF7F2]/40 text-[#5A4C41] hover:border-[#C9B49A]'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleIssue(item.id)}
                            className="mt-0.5 h-4 w-4 shrink-0 accent-[#2C221B]"
                          />
                          <span className="leading-snug">
                            <span className={checked ? 'font-medium text-[#2C221B]' : ''}>
                              {item.title}
                            </span>
                            {item.subtitle && (
                              <span className="block text-xs text-[#625448]">{item.subtitle}</span>
                            )}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                )}

                <div className="mt-5">
                  <label
                    htmlFor="sv-other-note"
                    className="block text-xs font-semibold text-[#2C221B]"
                  >
                    Catatan tambahan (opsional)
                  </label>
                  <textarea
                    id="sv-other-note"
                    rows={2}
                    value={otherNote}
                    onChange={(e) => setOtherNote(e.target.value)}
                    placeholder="Contoh: pernah kena air, tombol power agak keras, dll."
                    className="mt-1.5 w-full resize-none rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/40 px-3.5 py-2.5 text-sm text-[#2C221B] placeholder-[#625448]/70"
                  />
                </div>
              </section>

              {/* Group 3: Opsi Transaksi & Kontak */}
              <section className="rounded-xl border border-[#E2D8CA] bg-[#FFFDF9] p-5 sm:p-7">
                <h2 className="text-lg font-semibold text-[#2C221B]">
                  Detail Transaksi &amp; Kontak
                </h2>
                <p className="mt-1 text-sm text-[#625448]">
                  Estimasi harga dikirimkan ke WhatsApp yang kamu cantumkan.
                </p>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <span className="block text-xs font-semibold text-[#2C221B]">
                      Tujuan transaksi
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      {(['Jual Langsung (Cash Out)', 'Tukar Tambah Unit'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          aria-pressed={intent === opt}
                          onClick={() => setIntent(opt)}
                          className={`min-h-[46px] rounded-lg border px-3 text-xs font-medium transition-colors sm:text-sm ${
                            intent === opt
                              ? 'border-[#2C221B] bg-[#2C221B] text-[#FAF7F2]'
                              : 'border-[#D8CBB9] bg-[#FAF7F2]/50 text-[#2C221B] hover:border-[#8E6E46]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {intent === 'Tukar Tambah Unit' && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="sv-target"
                        className="block text-xs font-semibold text-[#2C221B]"
                      >
                        Target Unit Pengganti
                      </label>
                      <select
                        id="sv-target"
                        value={targetUnitId}
                        onChange={(e) => setTargetUnitId(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                      >
                        {readyUnits.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.code} · {u.model} {u.storage} ({formatRupiah(u.price)})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="sv-method"
                      className="block text-xs font-semibold text-[#2C221B]"
                    >
                      Metode Transaksi
                    </label>
                    <select
                      id="sv-method"
                      value={method}
                      onChange={(e) => setMethod(e.target.value as MethodType)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                    >
                      <option value="COD Jemput">COD Jemput (Area Jabodetabek)</option>
                      <option value="Datang ke Basecamp Bekasi">Datang ke Basecamp Bekasi</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="sv-area"
                      className="block text-xs font-semibold text-[#2C221B]"
                    >
                      Area
                    </label>
                    <select
                      id="sv-area"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3 text-sm text-[#2C221B]"
                    >
                      {JABODETABEK_AREAS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="sv-postal"
                      className="block text-xs font-semibold text-[#2C221B]"
                    >
                      Kode pos (opsional)
                    </label>
                    <input
                      id="sv-postal"
                      type="text"
                      inputMode="numeric"
                      maxLength={5}
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="Contoh: 17148"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#2C221B] placeholder-[#625448]/70 tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sv-name"
                      className="block text-xs font-semibold text-[#2C221B]"
                    >
                      Nama Lengkap
                    </label>
                    <input
                      id="sv-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama kamu"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#2C221B] placeholder-[#625448]/70"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="sv-phone"
                      className="block text-xs font-semibold text-[#2C221B]"
                    >
                      Nomor WhatsApp Aktif
                    </label>
                    <input
                      id="sv-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D8CBB9] bg-[#FAF7F2]/50 px-3.5 text-sm text-[#2C221B] placeholder-[#625448]/70 tabular-nums"
                    />
                  </div>
                </div>

                <label
                  htmlFor="sv-agree"
                  className="mt-5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-[#5A4C41]"
                >
                  <input
                    id="sv-agree"
                    type="checkbox"
                    checked={agreeEstimate}
                    onChange={(e) => setAgreeEstimate(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#2C221B]"
                  />
                  <span>
                    Saya mengerti bahwa harga akhir akan dikonfirmasi kembali setelah pemeriksaan
                    fisik dan fungsi perangkat secara langsung.
                  </span>
                </label>

                {errorMsg && (
                  <p role="alert" className="mt-4 text-sm font-medium text-[#8C2D22]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#2C221B] px-8 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#3A2E26] disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Mengirim survei...</span>
                    </>
                  ) : (
                    <span>Lanjutkan</span>
                  )}
                </button>
              </section>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
