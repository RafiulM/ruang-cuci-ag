"use client";

import { useCallback, useId, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Download, LoaderCircle } from "lucide-react";
import {
  formatQty,
  formatRupiah,
  formatShortDateTime,
} from "@/components/ruang-cuci/formatters";

export interface PeriodReportData {
  period: {
    from: string;
    to: string;
  };
  totalOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  activeOrders: number;
  totalBilledAmount: number;
  unpaidAmount: number;
  totalRevenue: number;
  revenueByMethod: {
    tunai: number;
    transfer: number;
  };
  dailyBreakdown: Array<{
    date: string;
    orderCount: number;
    revenue: number;
  }>;
}

export interface ArchiveOrderRow {
  id: string;
  orderCode: string;
  invoiceNumber: string;
  customerName: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  intakeDate: string;
  completedAt: string | null;
  items: Array<{
    serviceName: string;
    qty: number;
    unit: string;
  }>;
}

type PeriodKey = "hari" | "minggu" | "bulan";

function computePeriodRange(period: PeriodKey) {
  const now = new Date();
  let start: Date;
  if (period === "hari") {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  } else if (period === "minggu") {
    start = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
    start.setHours(0, 0, 0, 0);
  } else {
    start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  }
  return { from: start.toISOString(), to: now.toISOString() };
}

export function LaporanClient({
  initialReport,
  initialHistory,
}: {
  initialReport: PeriodReportData;
  initialHistory: ArchiveOrderRow[];
}) {
  const [period, setPeriod] = useState<PeriodKey>("bulan");
  const [report, setReport] = useState<PeriodReportData>(initialReport);
  const [history, setHistory] = useState<ArchiveOrderRow[]>(initialHistory);
  const [statusFilter, setStatusFilter] = useState<
    "semua" | "sudah_diambil" | "dibatalkan"
  >("semua");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const searchId = useId();

  const loadPeriod = useCallback(async (nextPeriod: PeriodKey) => {
    setPeriod(nextPeriod);
    setLoading(true);
    setErrorMsg("");
    try {
      const range = computePeriodRange(nextPeriod);
      const reportParams = new URLSearchParams(range);
      const orderParams = new URLSearchParams({
        scope: "history",
        limit: "50",
        ...range,
      });

      const [reportRes, ordersRes] = await Promise.all([
        fetch(`/api/reports?${reportParams.toString()}`, { cache: "no-store" }),
        fetch(`/api/orders?${orderParams.toString()}`, { cache: "no-store" }),
      ]);
      if (!reportRes.ok || !ordersRes.ok) {
        throw new Error("Gagal memuat laporan periode ini.");
      }

      const [reportJson, ordersJson] = await Promise.all([
        reportRes.json(),
        ordersRes.json(),
      ]);
      setReport(reportJson.data as PeriodReportData);
      setHistory(
        (
          ordersJson.data as Array<{
            id: string;
            orderCode: string;
            invoice: { invoiceNumber: string };
            customer: { name: string };
            status: string;
            paymentStatus: string;
            totalAmount: number;
            intakeDate: string;
            completedAt: string | null;
            items: Array<{ serviceName: string; qty: number; unit: string }>;
          }>
        ).map((o) => ({
          id: o.id,
          orderCode: o.orderCode,
          invoiceNumber: o.invoice.invoiceNumber,
          customerName: o.customer.name,
          status: o.status,
          paymentStatus: o.paymentStatus,
          totalAmount: o.totalAmount,
          intakeDate: o.intakeDate,
          completedAt: o.completedAt,
          items: o.items,
        })),
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memuat laporan.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return history.filter((row) => {
      if (statusFilter !== "semua" && row.status !== statusFilter) return false;
      if (q) {
        const hay =
          `${row.orderCode} ${row.invoiceNumber} ${row.customerName} ${row.items.map((i) => i.serviceName).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [history, statusFilter, search]);

  function handleExportCsv() {
    const header = [
      "Waktu Selesai",
      "Kode Pesanan",
      "Nomor Invoice",
      "Pelanggan",
      "Status",
      "Pembayaran",
      "Total",
    ];
    const rows = filteredRows.map((r) => [
      r.completedAt ?? r.intakeDate,
      r.orderCode,
      r.invoiceNumber,
      `"${r.customerName.replace(/"/g, '""')}"`,
      r.status,
      r.paymentStatus,
      String(r.totalAmount),
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-ruang-cuci-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const maxDailyRevenue = Math.max(
    1,
    ...report.dailyBreakdown.map((d) => d.revenue),
  );
  const cashPct =
    report.totalRevenue > 0
      ? Math.round((report.revenueByMethod.tunai / report.totalRevenue) * 100)
      : 0;
  const transferPct =
    report.totalRevenue > 0
      ? Math.round(
          (report.revenueByMethod.transfer / report.totalRevenue) * 100,
        )
      : 0;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="text-3xl font-semibold leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Riwayat &amp; Laporan Sederhana
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Ringkasan pendapatan lunas, komposisi pembayaran, dan arsip pesanan
            selesai.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Pilih periode laporan"
            className="inline-flex flex-wrap gap-1 rounded-lg border p-1"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            {(
              [
                { id: "hari", label: "Hari Ini" },
                { id: "minggu", label: "7 Hari" },
                { id: "bulan", label: "Bulan Ini" },
              ] as const
            ).map((p) => {
              const active = period === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={active}
                  disabled={loading}
                  onClick={() => void loadPeriod(p.id)}
                  className="rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--color-surface-elevated)",
                          color: "var(--color-primary-text)",
                        }
                      : { color: "var(--color-text-secondary)" }
                  }
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredRows.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors hover:border-primary disabled:opacity-50"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border-strong)",
            }}
          >
            <Download className="size-3.5" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
        </div>
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--color-danger-soft)",
            borderColor: "var(--color-danger)",
            color: "var(--color-danger-text)",
          }}
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      {/* KPI STRIP */}
      <section
        aria-label="Metrik periode"
        className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Total Pendapatan Lunas
          </div>
          <div
            className="mt-1 text-2xl font-semibold tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-primary-text)",
            }}
          >
            {formatRupiah(report.totalRevenue)}
          </div>
          <div
            className="mt-1 text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Total ditagihkan {formatRupiah(report.totalBilledAmount)}
          </div>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Pesanan Selesai Diambil
          </div>
          <div
            className="mt-1 text-2xl font-semibold tabular-nums"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {report.completedOrders} pesanan
          </div>
          <div
            className="mt-1 text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {report.activeOrders} aktif • {report.cancelledOrders} dibatalkan
          </div>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Tunai vs Transfer
          </div>
          <div className="mt-2 font-mono text-sm font-semibold tabular-nums">
            Tunai: {formatRupiah(report.revenueByMethod.tunai)}
          </div>
          <div
            className="mt-1 font-mono text-sm font-semibold tabular-nums"
            style={{ color: "var(--color-primary-text)" }}
          >
            Transfer: {formatRupiah(report.revenueByMethod.transfer)}
          </div>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Tagihan Belum Lunas
          </div>
          <div
            className="mt-1 text-2xl font-semibold tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-accent-text)",
            }}
          >
            {formatRupiah(report.unpaidAmount)}
          </div>
          <div
            className="mt-1 text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Dari total {report.totalOrders} pesanan periode ini
          </div>
        </div>
      </section>

      {/* DAILY BREAKDOWN + PAYMENT RATIO */}
      <section className="mb-6 grid gap-5 lg:grid-cols-[1.35fr_0.85fr]">
        <div
          className="flex flex-col gap-4 rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex items-center justify-between">
            <h2
              className="text-xl font-semibold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Rincian Pendapatan Harian
            </h2>
            {loading ? (
              <LoaderCircle
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : null}
          </div>

          {report.dailyBreakdown.length === 0 ? (
            <p
              className="text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Belum ada transaksi tercatat pada periode ini.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {report.dailyBreakdown.slice(-7).map((day) => {
                const widthPct = Math.round(
                  (day.revenue / maxDailyRevenue) * 100,
                );
                return (
                  <div key={day.date} className="flex flex-col gap-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-mono text-xs font-medium">
                        {day.date} • {day.orderCount} pesanan
                      </span>
                      <span className="font-mono text-xs font-semibold tabular-nums">
                        {formatRupiah(day.revenue)}
                      </span>
                    </div>
                    <div
                      className="h-2 overflow-hidden rounded-full"
                      style={{ backgroundColor: "var(--color-surface)" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: "var(--color-primary)",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          className="flex flex-col justify-between gap-4 rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div>
            <h2
              className="text-xl font-semibold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Komposisi Pembayaran
            </h2>
            <p
              className="mt-1.5 text-xs leading-relaxed"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Seluruh pelunasan dicatat manual oleh staff saat pelanggan
              membayar tunai atau transfer di meja outlet.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div
              className="flex items-center justify-between rounded-xl px-4 py-3"
              style={{ backgroundColor: "var(--color-surface)" }}
            >
              <span className="text-sm font-medium">Tunai di Kasir</span>
              <strong className="font-mono text-sm tabular-nums">
                {cashPct}%
              </strong>
            </div>
            <div
              className="flex items-center justify-between rounded-xl px-4 py-3"
              style={{ backgroundColor: "var(--color-primary-soft)" }}
            >
              <span
                className="text-sm font-medium"
                style={{ color: "var(--color-primary-text)" }}
              >
                Transfer Manual
              </span>
              <strong
                className="font-mono text-sm tabular-nums"
                style={{ color: "var(--color-primary-text)" }}
              >
                {transferPct}%
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* ARCHIVE TOOLBAR */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "semua", label: `Semua (${history.length})` },
              {
                id: "sudah_diambil",
                label: `Selesai (${history.filter((h) => h.status === "sudah_diambil").length})`,
              },
              {
                id: "dibatalkan",
                label: `Dibatalkan (${history.filter((h) => h.status === "dibatalkan").length})`,
              },
            ] as const
          ).map((pill) => {
            const active = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(pill.id)}
                className="rounded-full border px-3 py-1 text-xs"
                style={
                  active
                    ? {
                        backgroundColor: "var(--color-primary)",
                        borderColor: "var(--color-primary)",
                        color: "var(--color-text-inverse)",
                        fontWeight: 600,
                      }
                    : {
                        backgroundColor: "var(--color-bg)",
                        borderColor: "var(--color-border)",
                        color: "var(--color-text-secondary)",
                      }
                }
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="min-w-[240px] flex-1 sm:max-w-xs">
          <label htmlFor={searchId} className="sr-only">
            Cari arsip transaksi
          </label>
          <input
            id={searchId}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode pesanan atau pelanggan…"
            className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
            style={{
              backgroundColor: "var(--color-bg)",
              borderColor: "var(--color-border-strong)",
            }}
          />
        </div>
      </div>

      {/* ARCHIVE TABLE / EMPTY */}
      {filteredRows.length === 0 ? (
        <div
          className="rounded-2xl border p-10 text-center text-sm"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
            color: "var(--color-text-secondary)",
          }}
        >
          Belum ada pesanan selesai atau dibatalkan pada filter ini.
        </div>
      ) : (
        <>
          <section
            aria-label="Tabel riwayat pesanan"
            className="hidden overflow-hidden rounded-2xl border md:block"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr
                    className="border-b text-left text-xs font-semibold uppercase tracking-wider"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <th className="px-4 py-3">Waktu</th>
                    <th className="px-4 py-3">Kode &amp; Invoice</th>
                    <th className="px-4 py-3">Pelanggan</th>
                    <th className="px-4 py-3">Layanan</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Nota</th>
                  </tr>
                </thead>
                <tbody
                  className="divide-y"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  {filteredRows.map((row) => (
                    <tr key={row.id} className="text-sm">
                      <td
                        className="px-4 py-4 font-mono text-xs whitespace-nowrap tabular-nums"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {formatShortDateTime(row.completedAt ?? row.intakeDate)}
                      </td>
                      <td className="px-4 py-4">
                        <div
                          className="font-mono text-xs font-semibold tabular-nums"
                          style={{ color: "var(--color-primary-text)" }}
                        >
                          {row.orderCode}
                        </div>
                        <div
                          className="font-mono text-xs tabular-nums"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {row.invoiceNumber}
                        </div>
                      </td>
                      <td className="px-4 py-4 font-semibold">
                        {row.customerName}
                      </td>
                      <td className="px-4 py-4">
                        <div>{row.items[0]?.serviceName ?? "-"}</div>
                        <div
                          className="font-mono text-xs tabular-nums"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {row.items
                            .map((i) => formatQty(i.qty, i.unit))
                            .join(" • ")}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                          style={
                            row.status === "sudah_diambil"
                              ? {
                                  backgroundColor: "var(--color-success-soft)",
                                  color: "var(--color-success-text)",
                                }
                              : {
                                  backgroundColor: "var(--color-danger-soft)",
                                  color: "var(--color-danger-text)",
                                }
                          }
                        >
                          {row.status === "sudah_diambil"
                            ? row.paymentStatus === "lunas"
                              ? "Selesai • Lunas"
                              : "Selesai • Belum Lunas"
                            : "Dibatalkan"}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-mono font-semibold tabular-nums">
                        {row.status === "sudah_diambil"
                          ? formatRupiah(row.totalAmount)
                          : "-"}
                      </td>
                      <td className="px-4 py-4">
                        <Link
                          href={`/pesanan/${row.id}`}
                          className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
                          style={{ borderColor: "var(--color-border-strong)" }}
                        >
                          Lihat
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="flex flex-col gap-3 md:hidden">
            {filteredRows.map((row) => (
              <article
                key={row.id}
                className="flex flex-col gap-2 rounded-xl border p-4"
                style={{
                  backgroundColor: "var(--color-surface-elevated)",
                  borderColor: "var(--color-border)",
                }}
              >
                <div className="flex justify-between gap-2">
                  <strong className="text-sm">{row.customerName}</strong>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {row.status === "sudah_diambil"
                      ? formatRupiah(row.totalAmount)
                      : "Dibatalkan"}
                  </span>
                </div>
                <div
                  className="font-mono text-xs tabular-nums"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {row.orderCode} •{" "}
                  {formatShortDateTime(row.completedAt ?? row.intakeDate)}
                </div>
                <div
                  className="flex items-center justify-between border-t pt-2"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <span
                    className="text-xs"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {row.items[0]?.serviceName ?? "-"}
                  </span>
                  <Link
                    href={`/pesanan/${row.id}`}
                    className="rounded-lg border px-3 py-1 text-xs font-semibold"
                    style={{ borderColor: "var(--color-border-strong)" }}
                  >
                    Nota
                  </Link>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
