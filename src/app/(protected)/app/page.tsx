import type { Metadata } from "next";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  LayoutList,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { hasPermission, requireSession } from "@/lib/session";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Your app" };

export default async function AppPage() {
  const { user } = await requireSession();
  // Hiding the link is presentation only. /admin and its API guard themselves.
  const isAdmin = await hasPermission(user.id, { notes: ["read-any"] });

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
        <Check className="size-4" aria-hidden="true" /> You’re signed in
      </p>
      <h1
        className="text-3xl font-semibold tracking-tight sm:text-4xl"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Welcome, {user.name}.
      </h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground">
        Sesi staff Ruang Cuci aktif. Buka Dashboard Cucian Masuk untuk mulai
        mencatat pesanan, memperbarui status, dan menerbitkan invoice.
      </p>

      <section
        className="mt-8 rounded-2xl border bg-card p-6 sm:p-8"
        aria-labelledby="ruang-cuci-workspace"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              id="ruang-cuci-workspace"
              className="text-xl font-semibold tracking-tight"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Area Operasional Ruang Cuci
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Kelola antrean cucian, pelanggan, tarif layanan, dan laporan
              outlet.
            </p>
          </div>
          <Button asChild>
            <Link href="/dashboard">
              <LayoutList aria-hidden="true" />
              Buka Dashboard Cucian
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link
            href="/cucian-baru"
            className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary"
            style={{ backgroundColor: "var(--color-bg)" }}
          >
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--color-primary-soft)",
                color: "var(--color-primary-text)",
              }}
            >
              <Plus className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-sm font-semibold">Catat Cucian Baru</div>
              <div className="text-xs text-muted-foreground">
                Input pelanggan, berat/item, dan terbitkan invoice
              </div>
            </div>
          </Link>

          <Link
            href="/pelanggan"
            className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary"
            style={{ backgroundColor: "var(--color-bg)" }}
          >
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--color-primary-soft)",
                color: "var(--color-primary-text)",
              }}
            >
              <Users className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-sm font-semibold">Data Pelanggan</div>
              <div className="text-xs text-muted-foreground">
                Daftar nomor HP dan preferensi khusus cucian
              </div>
            </div>
          </Link>

          <Link
            href="/layanan"
            className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary"
            style={{ backgroundColor: "var(--color-bg)" }}
          >
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--color-primary-soft)",
                color: "var(--color-primary-text)",
              }}
            >
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-sm font-semibold">Layanan &amp; Tarif</div>
              <div className="text-xs text-muted-foreground">
                Atur harga per kg/pcs dan estimasi hari selesai
              </div>
            </div>
          </Link>

          <Link
            href="/lacak"
            className="flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary"
            style={{ backgroundColor: "var(--color-bg)" }}
          >
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "var(--color-primary-soft)",
                color: "var(--color-primary-text)",
              }}
            >
              <Search className="size-5" aria-hidden="true" />
            </span>
            <div>
              <div className="text-sm font-semibold">
                Halaman Lacak Pelanggan
              </div>
              <div className="text-xs text-muted-foreground">
                Tampilan publik tanpa login untuk cek status cucian
              </div>
            </div>
          </Link>
        </div>
      </section>

      {isAdmin && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card px-5 py-4">
          <p className="text-sm leading-6 text-muted-foreground">
            Your role can read every account’s notes.
          </p>
          <Button variant="outline" asChild size="sm">
            <Link href="/admin">
              <ShieldCheck aria-hidden="true" />
              Open admin
            </Link>
          </Button>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
        <span className="break-all text-muted-foreground">
          Signed in as {user.email}
        </span>
        <Button variant="ghost" asChild size="sm">
          <Link href="/">
            Kembali ke beranda
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
