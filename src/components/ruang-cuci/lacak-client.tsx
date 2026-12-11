"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Info,
  LoaderCircle,
  Phone,
  Search,
  SearchX,
  Store,
  Ticket,
  XCircle,
} from "lucide-react";
import { RuangCuciBrandMark } from "@/components/ruang-cuci/brand-mark";
import {
  formatDateTime,
  formatQty,
  formatRupiah,
  formatShortDateTime,
  getStatusMeta,
  getStatusStageIndex,
  WORKFLOW_STAGES,
} from "@/components/ruang-cuci/formatters";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/ruang-cuci/status-badges";
import { ThemeToggle } from "@/components/theme-toggle";

interface PublicTrackedOrder {
  orderCode: string;
  invoiceNumber: string;
  status: string;
  intakeDate: string;
  estimatedDone: string | null;
  completedAt: string | null;
  totalAmount: number;
  paymentStatus: string;
  paidAt: string | null;
  items: Array<{
    serviceName: string;
    unit: string;
    qty: number;
    unitPrice: number;
    subtotal: number;
  }>;
  statusHistory: Array<{
    status: string;
    note: string | null;
    createdAt: string;
  }>;
  outlet: {
    name: string;
    address: string;
    phone: string;
    invoiceFooter: string | null;
  };
}

export function LacakClient({ initialCode = "" }: { initialCode?: string }) {
  const [codeInput, setCodeInput] = useState(initialCode);
  const [phoneInput, setPhoneInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [tracked, setTracked] = useState<PublicTrackedOrder | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const codeFieldId = useId();
  const phoneFieldId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    const cleanCode = codeInput.trim();
    const cleanPhone = phoneInput.trim();
    if (!cleanCode || !cleanPhone) {
      setErrorMsg("Masukkan kode pesanan (atau nomor invoice) dan nomor HP.");
      setTracked(null);
      setHasSearched(true);
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setCopiedCode(false);
    try {
      const response = await fetch("/api/tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: cleanCode, phone: cleanPhone }),
      });

      const body = await response.json().catch(() => null);
      setHasSearched(true);

      if (!response.ok) {
        setTracked(null);
        if (response.status === 404) {
          setErrorMsg(
            "Pesanan tidak ditemukan. Pastikan kode pesanan (atau nomor invoice) dan nomor HP sama dengan yang dicatat oleh staff outlet.",
          );
        } else {
          setErrorMsg(
            body?.error?.message ||
              "Periksa kembali format kode pesanan dan nomor HP Anda.",
          );
        }
        return;
      }

      setTracked(body.data as PublicTrackedOrder);
    } catch {
      setTracked(null);
      setHasSearched(true);
      setErrorMsg("Tidak dapat menghubungi server. Coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setCodeInput("");
    setPhoneInput("");
    setErrorMsg("");
    setTracked(null);
    setHasSearched(false);
    setCopiedCode(false);
  }

  function handleCopyCode() {
    if (!tracked) return;
    navigator.clipboard?.writeText(tracked.orderCode).catch(() => {});
    setCopiedCode(true);
  }

  const stageMeta = tracked ? getStatusMeta(tracked.status) : null;
  const stageIndex = tracked ? getStatusStageIndex(tracked.status) : -1;
  const isCancelled = tracked?.status === "dibatalkan";
  const isReadyOrDone = stageIndex >= 3;

  return (
    <div
      className="flex min-h-screen flex-col overflow-x-clip"
      style={{
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text)",
      }}
    >
      {/* PUBLIC HEADER */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--color-bg) 92%, transparent)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="mx-auto flex min-h-16 w-full max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              aria-label="Ruang Cuci — Beranda"
              className="inline-flex items-center gap-3 rounded-lg transition-opacity hover:opacity-85"
            >
              <RuangCuciBrandMark />
              <span
                className="text-xl font-semibold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Ruang Cuci
              </span>
            </Link>
            <span
              className="rounded-full px-3 py-1 text-xs font-semibold"
              style={{
                backgroundColor: "var(--color-primary-soft)",
                color: "var(--color-primary-text)",
              }}
            >
              Lacak Pelanggan • Tanpa Login
            </span>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle variant="icon" />
            <Link
              href="/"
              className="rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Beranda
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors hover:bg-secondary"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border-strong)",
              }}
            >
              Masuk Staff
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 sm:px-6">
          {/* INTRO & LOOKUP FORM */}
          <section aria-labelledby="lacak-heading">
            <div className="mb-6 max-w-[760px]">
              <h1
                id="lacak-heading"
                className="mb-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Lacak status cucian &amp; tagihan Anda
              </h1>
              <p
                className="text-base leading-relaxed"
                style={{ color: "var(--color-text-secondary)" }}
              >
                Masukkan kode pesanan atau nomor invoice beserta nomor HP yang
                terdaftar saat menitipkan cucian.
              </p>
            </div>

            <div
              className="rounded-2xl border p-5 shadow-xs sm:p-6"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border)",
              }}
            >
              <form
                onSubmit={handleSubmit}
                className="grid items-end gap-4 md:grid-cols-[1fr_1fr_auto]"
              >
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={codeFieldId}
                    className="text-sm font-semibold"
                  >
                    Kode Pesanan atau Nomor Invoice
                  </label>
                  <input
                    id={codeFieldId}
                    name="code"
                    type="text"
                    required
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="Contoh: LDY-261210-ABC123 atau INV-..."
                    className="w-full rounded-lg border px-4 py-2.5 font-mono text-sm outline-none transition-colors focus:border-primary"
                    style={{
                      backgroundColor: "var(--color-surface-elevated)",
                      borderColor: "var(--color-border-strong)",
                    }}
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={phoneFieldId}
                    className="text-sm font-semibold"
                  >
                    Nomor HP Terdaftar
                  </label>
                  <input
                    id={phoneFieldId}
                    name="phone"
                    type="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="0812-3456-7890"
                    className="w-full rounded-lg border px-4 py-2.5 font-mono text-sm outline-none transition-colors focus:border-primary"
                    style={{
                      backgroundColor: "var(--color-surface-elevated)",
                      borderColor: "var(--color-border-strong)",
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-semibold shadow-xs transition-colors disabled:opacity-60"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    borderColor: "var(--color-primary)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  {loading ? (
                    <>
                      <LoaderCircle
                        className="size-4 animate-spin motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                      <span>Mencari…</span>
                    </>
                  ) : (
                    <>
                      <Search className="size-4" aria-hidden="true" />
                      <span>Cek Status</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </section>

          {/* INITIAL EMPTY STATE */}
          {!hasSearched ? (
            <section
              className="flex flex-col items-center gap-3 rounded-2xl border p-8 text-center"
              style={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
              }}
            >
              <Ticket
                className="size-8"
                style={{ color: "var(--color-primary-text)" }}
                aria-hidden="true"
              />
              <h2
                className="text-xl font-semibold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Siap mengecek cucian Anda
              </h2>
              <p
                className="max-w-[48ch] text-sm leading-relaxed"
                style={{ color: "var(--color-text-secondary)" }}
              >
                Kode pesanan tercantum pada nota cetak atau pesan dari staff
                outlet. Nomor HP digunakan untuk verifikasi agar data cucian
                Anda tetap aman.
              </p>
            </section>
          ) : errorMsg || !tracked ? (
            <section
              role="alert"
              className="flex flex-col items-start gap-4 rounded-2xl border p-6 sm:p-8"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-danger)",
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: "var(--color-danger-soft)",
                    color: "var(--color-danger-text)",
                  }}
                >
                  <SearchX className="size-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    className="text-xl font-semibold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Pesanan tidak ditemukan
                  </h2>
                  <p
                    className="mt-1 text-sm leading-relaxed"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {errorMsg}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border px-4 py-2 text-xs font-semibold transition-colors hover:bg-secondary"
                style={{
                  backgroundColor: "var(--color-surface-elevated)",
                  borderColor: "var(--color-border-strong)",
                }}
              >
                Bersihkan Form
              </button>
            </section>
          ) : (
            <section
              aria-live="polite"
              className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]"
            >
              {/* LEFT: STATUS, TIMELINE, ITEMS */}
              <div className="flex flex-col gap-6">
                <div
                  className="flex flex-col gap-5 rounded-2xl border p-6"
                  style={{
                    backgroundColor: "var(--color-surface-elevated)",
                    borderColor: "var(--color-border)",
                  }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-semibold tabular-nums">
                          {tracked.orderCode}
                        </span>
                        <span
                          className="font-mono text-xs tabular-nums"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          • {tracked.invoiceNumber}
                        </span>
                      </div>
                      <span
                        className="text-sm"
                        style={{ color: "var(--color-text-secondary)" }}
                      >
                        Masuk {formatDateTime(tracked.intakeDate)}
                      </span>
                    </div>

                    <OrderStatusBadge status={tracked.status} />
                  </div>

                  {/* STATUS CALLOUT */}
                  <div
                    className="flex items-start gap-3 rounded-xl p-4 text-sm leading-relaxed"
                    style={{
                      backgroundColor: isCancelled
                        ? "var(--color-danger-soft)"
                        : isReadyOrDone
                          ? "var(--color-success-soft)"
                          : "var(--color-primary-soft)",
                      color: isCancelled
                        ? "var(--color-danger-text)"
                        : isReadyOrDone
                          ? "var(--color-success-text)"
                          : "var(--color-primary-text)",
                    }}
                  >
                    {isCancelled ? (
                      <XCircle
                        className="mt-0.5 size-5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : isReadyOrDone ? (
                      <CheckCircle2
                        className="mt-0.5 size-5 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Info
                        className="mt-0.5 size-5 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{stageMeta?.customerMessage}</span>
                  </div>

                  {/* 5-STAGE TRACKER */}
                  {!isCancelled ? (
                    <div>
                      <div
                        className="mb-3 text-xs font-semibold uppercase tracking-wider"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Tahap Pengerjaan ({Math.max(stageIndex + 1, 1)} dari 5)
                      </div>
                      <div className="grid gap-2 sm:grid-cols-5">
                        {WORKFLOW_STAGES.map((stage, idx) => {
                          const reached = idx <= stageIndex;
                          const current = idx === stageIndex;
                          const log = tracked.statusHistory.find(
                            (h) => h.status === stage.id,
                          );
                          return (
                            <div
                              key={stage.id}
                              className="flex flex-col gap-1 rounded-lg border p-3"
                              style={{
                                backgroundColor: current
                                  ? "var(--color-primary-soft)"
                                  : reached
                                    ? "var(--color-bg)"
                                    : "var(--color-surface)",
                                borderColor: current
                                  ? "var(--color-primary)"
                                  : "var(--color-border)",
                              }}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span
                                  className="font-mono text-xs"
                                  style={{ color: "var(--color-text-muted)" }}
                                >
                                  {stage.step}
                                </span>
                                {reached ? (
                                  <CheckCircle2
                                    className="size-3.5"
                                    style={{ color: "var(--color-primary-text)" }}
                                    aria-hidden="true"
                                  />
                                ) : null}
                              </div>
                              <span
                                className="text-xs font-semibold"
                                style={{
                                  color: reached
                                    ? "var(--color-text)"
                                    : "var(--color-text-muted)",
                                }}
                              >
                                {stage.shortLabel}
                              </span>
                              <span
                                className="font-mono text-[11px] tabular-nums"
                                style={{ color: "var(--color-text-muted)" }}
                              >
                                {log
                                  ? formatShortDateTime(log.createdAt)
                                  : "Menunggu"}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* ITEMS BREAKDOWN */}
                <div
                  className="flex flex-col gap-4 rounded-2xl border p-6"
                  style={{
                    backgroundColor: "var(--color-surface-elevated)",
                    borderColor: "var(--color-border)",
                  }}
                >
                  <h2
                    className="text-xl font-semibold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Rincian Cucian
                  </h2>

                  <div
                    className="divide-y border-t"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    {tracked.items.map((item, idx) => (
                      <div
                        key={`${item.serviceName}-${idx}`}
                        className="flex items-center justify-between gap-4 py-3.5"
                      >
                        <div className="flex flex-col gap-0.5">
                          <span className="text-sm font-semibold">
                            {item.serviceName}
                          </span>
                          <span
                            className="font-mono text-xs tabular-nums"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {formatQty(item.qty, item.unit)} ×{" "}
                            {formatRupiah(item.unitPrice)}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT: BILLING & OUTLET INFO */}
              <div className="flex flex-col gap-5">
                <div
                  className="flex flex-col gap-5 rounded-2xl border p-6"
                  style={{
                    backgroundColor: "var(--color-surface-elevated)",
                    borderColor: "var(--color-border)",
                  }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      Total Tagihan
                    </span>
                    <PaymentStatusBadge status={tracked.paymentStatus} />
                  </div>

                  <div
                    className="text-3xl font-semibold tabular-nums"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {formatRupiah(tracked.totalAmount)}
                  </div>

                  <div
                    className="flex flex-col gap-2 border-t pt-4 text-sm"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <div className="flex justify-between gap-3">
                      <span style={{ color: "var(--color-text-muted)" }}>
                        Estimasi selesai
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {formatDateTime(tracked.estimatedDone)}
                      </span>
                    </div>
                    {tracked.paidAt ? (
                      <div className="flex justify-between gap-3">
                        <span style={{ color: "var(--color-text-muted)" }}>
                          Waktu pelunasan
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums">
                          {formatDateTime(tracked.paidAt)}
                        </span>
                      </div>
                    ) : (
                      <p
                        className="pt-1 text-xs leading-relaxed"
                        style={{ color: "var(--color-text-secondary)" }}
                      >
                        Pembayaran dilakukan langsung di tempat (tunai atau
                        transfer) saat mengambil cucian.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary"
                    style={{
                      backgroundColor: "var(--color-surface-elevated)",
                      borderColor: "var(--color-border-strong)",
                    }}
                  >
                    {copiedCode ? (
                      <Check className="size-4" aria-hidden="true" />
                    ) : (
                      <Copy className="size-4" aria-hidden="true" />
                    )}
                    <span>
                      {copiedCode
                        ? "Kode Pesanan Tersalin"
                        : "Salin Kode Pesanan"}
                    </span>
                  </button>
                </div>

                {/* OUTLET INFO */}
                <div
                  className="flex flex-col gap-3 rounded-2xl border p-5"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    borderColor: "var(--color-border)",
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Store
                      className="size-4"
                      style={{ color: "var(--color-primary-text)" }}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold">
                      {tracked.outlet.name || "Ruang Cuci"}
                    </span>
                  </div>
                  {tracked.outlet.address ? (
                    <p
                      className="text-xs leading-relaxed"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {tracked.outlet.address}
                    </p>
                  ) : null}
                  {tracked.outlet.phone ? (
                    <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                      <Phone
                        className="size-3.5"
                        style={{ color: "var(--color-primary-text)" }}
                        aria-hidden="true"
                      />
                      <span>{tracked.outlet.phone}</span>
                    </div>
                  ) : null}
                  {tracked.outlet.invoiceFooter ? (
                    <p
                      className="border-t pt-2.5 text-xs leading-relaxed"
                      style={{
                        borderColor: "var(--color-border)",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {tracked.outlet.invoiceFooter}
                    </p>
                  ) : null}
                </div>

                <p
                  className="text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Halaman ini bersifat hanya-baca. Untuk perubahan catatan
                  cucian, silakan hubungi staff outlet.
                </p>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
