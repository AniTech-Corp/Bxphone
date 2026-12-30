'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ClipboardList,
  ExternalLink,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Smartphone,
  Wrench,
  X,
} from 'lucide-react'
import { BexPhoneLogo } from '@/components/Navbar'
import { type AdminTabId } from '@/lib/admin-types'

interface NavItem {
  id: AdminTabId
  label: string
  shortHint: string
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
  badgeCount?: number
}

interface NavGroup {
  label: string
  items: NavItem[]
}

interface AdminShellProps {
  activeTab: AdminTabId
  onSelectTab: (tab: AdminTabId) => void
  pageTitle: string
  pageSubtitle: string
  newLeadsCount: number
  urgentLeadsCount: number
  readyUnitsCount: number
  authRequired: boolean
  onLogout: () => void
  headerAction?: React.ReactNode
  children: React.ReactNode
}

export const AdminShell: React.FC<AdminShellProps> = ({
  activeTab,
  onSelectTab,
  pageTitle,
  pageSubtitle,
  newLeadsCount,
  urgentLeadsCount,
  readyUnitsCount,
  authRequired,
  onLogout,
  headerAction,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!mobileOpen) return
    closeButtonRef.current?.focus()
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const groups: NavGroup[] = [
    {
      label: 'Operasional',
      items: [
        {
          id: 'overview',
          label: 'Ringkasan',
          shortHint: 'Antrean lead & kesiapan sistem',
          icon: LayoutDashboard,
        },
        {
          id: 'leads',
          label: 'Lead & Order',
          shortHint: 'Pesanan masuk & tindak lanjut WA',
          icon: ClipboardList,
          badgeCount: newLeadsCount,
        },
      ],
    },
    {
      label: 'Katalog & Harga',
      items: [
        {
          id: 'units',
          label: 'Katalog Unit',
          shortHint: 'Kelola stok ready & terjual',
          icon: Smartphone,
          badgeCount: readyUnitsCount,
        },
        {
          id: 'services',
          label: 'Tarif Servis',
          shortHint: 'Biaya ganti part & Home Service',
          icon: Wrench,
        },
        {
          id: 'content',
          label: 'Konten & Lokasi',
          shortHint: 'COD, banner, artikel, testimoni',
          icon: FileText,
        },
      ],
    },
    {
      label: 'Sistem',
      items: [
        {
          id: 'settings',
          label: 'Jarvis & Pengaturan',
          shortHint: 'Webhook HMAC, WA admin, PIN',
          icon: Settings,
        },
      ],
    },
  ]

  const renderNavItems = (isMobile: boolean, isCollapsed: boolean) => (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.label}>
          {(!isCollapsed || isMobile) && (
            <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#625448]">
              {group.label}
            </p>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = item.icon
              const isActive = activeTab === item.id
              const hasUrgentLeadBadge = item.id === 'leads' && urgentLeadsCount > 0
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectTab(item.id)
                      if (isMobile) {
                        setMobileOpen(false)
                        menuButtonRef.current?.focus()
                      }
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={isCollapsed && !isMobile ? item.label : undefined}
                    title={isCollapsed && !isMobile ? item.label : undefined}
                    className={`relative flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#725534] ${
                      isActive
                        ? 'bg-[#2C221B] font-semibold text-[#FAF7F2]'
                        : 'font-medium text-[#3D3128] hover:bg-[#EFE6DA] hover:text-[#2C221B]'
                    } ${isCollapsed && !isMobile ? 'justify-center px-0' : ''}`}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-[#E6C99E]"
                      />
                    )}
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 ${
                        isActive ? 'text-[#E6C99E]' : 'text-[#625448]'
                      }`}
                      aria-hidden={true}
                    />
                    {(!isCollapsed || isMobile) && (
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    )}
                    {(!isCollapsed || isMobile) &&
                      typeof item.badgeCount === 'number' &&
                      item.badgeCount > 0 && (
                        <span
                          className={`inline-flex min-w-[24px] items-center justify-center rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums ${
                            hasUrgentLeadBadge
                              ? isActive
                                ? 'bg-[#FDF2F2] text-[#8A2424]'
                                : 'bg-[#8A2424] text-white'
                              : isActive
                                ? 'bg-[#46372C] text-[#FAF7F2]'
                                : 'bg-[#E9DDD0] text-[#2C221B]'
                          }`}
                        >
                          {item.badgeCount}
                        </span>
                      )}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )

  return (
    <div className="flex min-h-screen w-full bg-[#FAF7F2] text-[#2C221B]">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Navigasi panel admin"
        className={`hidden shrink-0 flex-col border-r border-[#DFD3C3] bg-[#F4ECE1] transition-[width] duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-[264px]'
        }`}
      >
        <div
          className={`flex h-[72px] items-center border-b border-[#DFD3C3] px-4 ${
            collapsed ? 'justify-center' : 'justify-between gap-2'
          }`}
        >
          <Link
            href="/"
            title="Kembali ke beranda BexPhone"
            className="flex min-h-[44px] items-center gap-2.5 text-[#2C221B]"
          >
            <BexPhoneLogo className="h-8 w-8 shrink-0" />
            {!collapsed && (
              <span className="truncate text-lg font-semibold tracking-tight">
                bex<span className="text-[#725534]">phone</span>
                <span className="ml-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#625448]">
                  Admin
                </span>
              </span>
            )}
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {renderNavItems(false, collapsed)}
        </nav>

        <div className="border-t border-[#DFD3C3] p-3">
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setCollapsed((v) => !v)}
              aria-expanded={!collapsed}
              aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg border border-[#C9B49A] bg-[#FFFDF9] px-3 text-sm font-medium text-[#2C221B] hover:bg-[#FAF7F2] ${
                collapsed ? 'justify-center px-0' : ''
              }`}
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4 text-[#625448]" aria-hidden="true" />
              ) : (
                <>
                  <PanelLeftClose className="h-4 w-4 text-[#625448]" aria-hidden="true" />
                  <span>Ciutkan Menu</span>
                </>
              )}
            </button>

            {authRequired && (
              <button
                type="button"
                onClick={onLogout}
                aria-label={collapsed ? 'Kunci sesi admin' : undefined}
                title={collapsed ? 'Kunci sesi admin' : undefined}
                className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-[#8A2424] hover:bg-[#FDF2F2] ${
                  collapsed ? 'justify-center px-0' : ''
                }`}
              >
                <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span>Kunci Sesi</span>}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi admin"
        >
          <div
            className="absolute inset-0 bg-[#211914]/55"
            onClick={() => {
              setMobileOpen(false)
              menuButtonRef.current?.focus()
            }}
            aria-hidden="true"
          />
          <div className="relative flex h-full w-[86%] max-w-[300px] flex-col border-r border-[#DFD3C3] bg-[#F4ECE1] shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[#DFD3C3] px-4">
              <div className="flex items-center gap-2.5">
                <BexPhoneLogo className="h-8 w-8 shrink-0" />
                <span className="text-lg font-semibold tracking-tight text-[#2C221B]">
                  bex<span className="text-[#725534]">phone</span>
                </span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  menuButtonRef.current?.focus()
                }}
                aria-label="Tutup menu navigasi"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#C9B49A] bg-[#FFFDF9] text-[#2C221B] hover:bg-[#FAF7F2]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-5">
              {renderNavItems(true, false)}
            </nav>
            <div className="space-y-2 border-t border-[#DFD3C3] p-4">
              <Link
                href="/"
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#C9B49A] bg-[#FFFDF9] text-sm font-medium text-[#2C221B]"
              >
                <ExternalLink className="h-4 w-4 text-[#725534]" aria-hidden="true" />
                <span>Lihat Situs Toko</span>
              </Link>
              {authRequired && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onLogout()
                  }}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#E3B5B5] bg-[#FDF2F2] text-sm font-medium text-[#8A2424]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Kunci Sesi</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#DFD3C3] bg-[#FFFDF9]">
          <div className="flex min-h-[64px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:min-h-[72px] lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={menuButtonRef}
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-expanded={mobileOpen}
                aria-label="Buka menu navigasi admin"
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3 text-sm font-medium text-[#2C221B] hover:bg-[#EFE6DA] lg:hidden"
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
                <span>Menu</span>
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-semibold tracking-tight text-[#2C221B] sm:text-xl">
                  {pageTitle}
                </h1>
                <p className="hidden truncate text-xs text-[#625448] sm:block">
                  {pageSubtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {headerAction}
              <Link
                href="/"
                className="hidden min-h-[44px] items-center gap-1.5 rounded-lg border border-[#C9B49A] bg-[#FAF7F2] px-3.5 text-sm font-medium text-[#2C221B] transition-colors hover:bg-[#EFE6DA] sm:inline-flex"
              >
                <ExternalLink className="h-4 w-4 text-[#725534]" aria-hidden="true" />
                <span>Lihat Situs</span>
              </Link>
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-[1240px]">
            {!authRequired && (
              <div
                role="note"
                className="mb-6 flex flex-col items-start justify-between gap-3 rounded-lg border border-[#C9B49A] bg-[#F4ECE1] px-4 py-3 text-xs text-[#2C221B] sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-2.5 sm:items-center">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#725534] sm:mt-0" aria-hidden="true" />
                  <p>
                    Mode lokal aktif: <code className="font-mono font-medium">ADMIN_DASHBOARD_PIN</code>{' '}
                    belum diset di <code className="font-mono">.env.local</code>. Tambahkan PIN sebelum
                    deploy online agar halaman ini terkunci.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTab('settings')}
                  className="inline-flex min-h-[36px] shrink-0 items-center rounded-md border border-[#8E6E46] bg-[#FFFDF9] px-3 font-medium text-[#725534] hover:bg-[#FAF7F2]"
                >
                  Lihat Pengaturan
                </button>
              </div>
            )}
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
