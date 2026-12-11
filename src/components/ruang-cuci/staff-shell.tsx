"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BarChart3,
  LayoutList,
  LogOut,
  Menu,
  Plus,
  PlusCircle,
  ReceiptText,
  Search,
  Sparkles,
  Store,
  Users,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { RuangCuciBrandMark } from "@/components/ruang-cuci/brand-mark";
import { getInitials } from "@/components/ruang-cuci/formatters";
import { ThemeToggle } from "@/components/theme-toggle";

interface StaffShellProps {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
  };
  outletName: string;
  activeOrdersCount: number;
}

const NAV_GROUPS = [
  {
    id: "operasional",
    label: "Operasional",
    items: [
      {
        id: "dashboard",
        label: "Dashboard Cucian",
        href: "/dashboard",
        icon: LayoutList,
        showActiveCount: true,
      },
      {
        id: "cucian-baru",
        label: "Catat Cucian Baru",
        href: "/cucian-baru",
        icon: PlusCircle,
      },
      {
        id: "pesanan",
        label: "Detail & Invoice",
        href: "/pesanan",
        icon: ReceiptText,
      },
    ],
  },
  {
    id: "master",
    label: "Master Data",
    items: [
      { id: "pelanggan", label: "Pelanggan", href: "/pelanggan", icon: Users },
      {
        id: "layanan",
        label: "Layanan & Tarif",
        href: "/layanan",
        icon: Sparkles,
      },
    ],
  },
  {
    id: "manajemen",
    label: "Manajemen Outlet",
    items: [
      {
        id: "laporan",
        label: "Riwayat & Laporan",
        href: "/laporan",
        icon: BarChart3,
      },
      {
        id: "pengaturan",
        label: "Pengaturan Outlet",
        href: "/pengaturan",
        icon: Store,
      },
    ],
  },
] as const;

function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/cucian-baru")) return "Catat Cucian Baru";
  if (pathname.startsWith("/pesanan")) return "Detail & Invoice";
  if (pathname.startsWith("/pelanggan")) return "Data Pelanggan";
  if (pathname.startsWith("/layanan")) return "Layanan & Tarif";
  if (pathname.startsWith("/laporan")) return "Riwayat & Laporan";
  if (pathname.startsWith("/pengaturan")) return "Pengaturan Outlet";
  return "Dashboard Cucian";
}

export function StaffShell({
  children,
  user,
  outletName,
  activeOrdersCount,
}: StaffShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const pageTitle = getPageTitle(pathname);
  const displayOutlet = outletName.trim() || "Ruang Cuci";

  function renderNav(onNavigate?: () => void) {
    return (
      <nav aria-label="Navigasi utama staff" className="flex flex-col gap-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="flex flex-col gap-1">
            <div
              className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--color-text-muted)" }}
            >
              {group.label}
            </div>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isCurrent =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  pathname.startsWith(`${item.href}/`));
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={onNavigate}
                  className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  style={
                    isCurrent
                      ? {
                          backgroundColor: "var(--color-primary-soft)",
                          color: "var(--color-primary-text)",
                          borderColor:
                            "color-mix(in srgb, var(--color-primary) 28%, transparent)",
                          fontWeight: 600,
                        }
                      : {
                          backgroundColor: "transparent",
                          color: "var(--color-text-secondary)",
                          borderColor: "transparent",
                          fontWeight: 500,
                        }
                  }
                >
                  <span className="inline-flex min-w-0 items-center gap-3">
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {"showActiveCount" in item && item.showActiveCount ? (
                    <span
                      className="rounded-full border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums"
                      style={
                        isCurrent
                          ? {
                              backgroundColor: "var(--color-primary)",
                              color: "var(--color-text-inverse)",
                              borderColor: "var(--color-primary)",
                            }
                          : {
                              backgroundColor: "var(--color-surface-elevated)",
                              color: "var(--color-text-secondary)",
                              borderColor: "var(--color-border)",
                            }
                      }
                    >
                      {activeOrdersCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    );
  }

  return (
    <div
      className="flex min-h-screen overflow-x-clip"
      style={{
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text)",
      }}
    >
      {/* DESKTOP SIDEBAR */}
      <aside
        className="sticky top-0 hidden h-screen w-[260px] shrink-0 flex-col justify-between gap-6 overflow-y-auto border-r px-4 py-5 lg:flex print:hidden"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4">
            <Link
              href="/"
              aria-label="Ruang Cuci — Kembali ke beranda"
              className="inline-flex items-center gap-3 rounded-lg p-1 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <RuangCuciBrandMark />
              <div className="flex min-w-0 flex-col">
                <span
                  className="truncate text-lg font-semibold leading-tight"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Ruang Cuci
                </span>
                <span
                  className="truncate text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {displayOutlet}
                </span>
              </div>
            </Link>

            <Link
              href="/cucian-baru"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              style={{
                backgroundColor: "var(--color-primary)",
                borderColor: "var(--color-primary)",
                color: "var(--color-text-inverse)",
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Cucian Baru</span>
            </Link>
          </div>

          {renderNav()}
        </div>

        <div
          className="flex flex-col gap-3 border-t pt-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <ThemeToggle variant="row" />

          <Link
            href="/lacak"
            className="flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
              color: "var(--color-text-secondary)",
            }}
          >
            <span className="inline-flex items-center gap-2">
              <Search className="size-3.5" aria-hidden="true" />
              <span>Halaman Lacak Pelanggan</span>
            </span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>

          <div
            className="flex items-center justify-between gap-3 rounded-lg border p-2"
            style={{
              backgroundColor: "var(--color-bg)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-ink)",
                  color: "var(--color-text-inverse)",
                }}
              >
                {getInitials(user.name)}
              </div>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-xs font-semibold">
                  {user.name}
                </span>
                <span
                  className="truncate text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {user.email}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              aria-label="Keluar dari akun staff"
              title="Keluar"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border)",
                color: "var(--color-text-secondary)",
              }}
            >
              <LogOut className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN COLUMN */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* MOBILE TOP BAR */}
        <header
          className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b px-4 py-3 backdrop-blur-md lg:hidden print:hidden"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--color-bg) 94%, transparent)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Ruang Cuci Dashboard"
              className="shrink-0"
            >
              <RuangCuciBrandMark />
            </Link>
            <div className="flex min-w-0 flex-col">
              <span
                className="truncate text-base font-semibold leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {pageTitle}
              </span>
              <span
                className="truncate text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                {displayOutlet}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="icon" className="size-10" />
            <Link
              href="/cucian-baru"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--color-text-inverse)",
              }}
            >
              <Plus className="size-3.5" aria-hidden="true" />
              <span>Baru</span>
            </Link>
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Tutup menu staff" : "Buka menu staff"}
              aria-expanded={mobileMenuOpen}
              aria-controls="staff-mobile-drawer"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex size-10 items-center justify-center rounded-lg border"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border-strong)",
              }}
            >
              {mobileMenuOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </header>

        {/* MOBILE DRAWER */}
        {mobileMenuOpen ? (
          <div
            id="staff-mobile-drawer"
            className="flex flex-col gap-4 border-b p-4 lg:hidden print:hidden"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            {renderNav(() => setMobileMenuOpen(false))}
            <div
              className="flex flex-col gap-3 border-t pt-3"
              style={{ borderColor: "var(--color-border)" }}
            >
              <ThemeToggle variant="row" />
              <div className="flex items-center justify-between gap-3">
                <Link
                  href="/lacak"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex flex-1 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--color-surface-elevated)",
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  <span>Halaman Lacak Pelanggan</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  aria-label="Keluar dari akun staff"
                  className="inline-flex size-9 items-center justify-center rounded-lg border"
                  style={{
                    backgroundColor: "var(--color-surface-elevated)",
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* PAGE CONTENT */}
        <main
          id="main-content"
          className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
