"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Banknote,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronRight,
  Inbox,
  Landmark,
  LoaderCircle,
  PackageCheck,
  Plus,
  Search,
  StickyNote,
  Wallet,
  WashingMachine,
  X,
} from "lucide-react";
import type { OrderStatus, PaymentMethod } from "@/lib/laundry";
import {
  formatQty,
  formatRupiah,
  formatShortDateTime,
  getStatusMeta,
  isSameLocalDay,
} from "@/components/ruang-cuci/formatters";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/ruang-cuci/status-badges";
import {
  ServiceEarningsChart,
  type ServiceEarningsChartData,
  type ServiceEarningsRangeDays,
} from "@/components/ruang-cuci/service-earnings-chart";

export interface DashboardSummaryData {
  statusCounts: Record<OrderStatus, number>;
  activeOrdersCount: number;
  unpaidOrdersCount: number;
  unpaidTotalAmount: number;
  todayOrdersCount: number;
  todayRevenue: number;
}

export interface DashboardOrderRow {
  id: string;
  orderCode: string;
  status: string;
  intakeDate: string;
  estimatedDone: string | null;
  completedAt: string | null;
  totalAmount: number;
  paymentStatus: string;
  notes: string | null;
  updatedAt: string;
  customer: {
    id: string;
    name: string;
    phone: string;
  };
  invoice: {
    id: string;
    invoiceNumber: string;
    paidAt: string | null;
  };
  items: Array<{
    id: string;
    serviceId: string;
    serviceName: string;
    unit: string;
    qty: number;
    unitPrice: number;
    subtotal: number;
  }>;
}

type StatusFilter =
  | "aktif"
  | "diterima"
  | "dicuci"
  | "dikeringkan"
  | "siap_diambil"
  | "sudah_diambil";

type PaymentFilter = "semua" | "belum_lunas" | "lunas";

function summarizeItems(items: DashboardOrderRow["items"]) {
  if (items.length === 0) return { title: "-", qty: "-" };
  if (items.length === 1) {
    return {
      title: items[0].serviceName,
      qty: formatQty(items[0].qty, items[0].unit),
    };
  }
  return {
    title: `${items[0].serviceName} +${items.length - 1} lainnya`,
    qty: items.map((i) => formatQty(i.qty, i.unit)).join(" • "),
  };
}

export function DashboardClient({
  initialSummary,
  initialOrders,
  initialServiceEarnings,
  outletName,
}: {
  initialSummary: DashboardSummaryData;
  initialOrders: DashboardOrderRow[];
  initialServiceEarnings: ServiceEarningsChartData;
  outletName: string;
}) {
  const router = useRouter();
  const [summary, setSummary] = useState<DashboardSummaryData>(initialSummary);
  const [orders, setOrders] = useState<DashboardOrderRow[]>(initialOrders);
  const [serviceEarnings, setServiceEarnings] =
    useState<ServiceEarningsChartData>(initialServiceEarnings);
  const [earningsDays, setEarningsDays] =
    useState<ServiceEarningsRangeDays>(7);
  const [earningsLoading, setEarningsLoading] = useState(false);
  const [earningsError, setEarningsError] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("aktif");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [feedback, setFeedback] = useState("");

  // Payment dialog state
  const [payingOrder, setPayingOrder] = useState<DashboardOrderRow | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>("tunai");
  const [alsoMarkPickedUp, setAlsoMarkPickedUp] = useState(false);
  const [paySubmitting, setPaySubmitting] = useState(false);
  const [payError, setPayError] = useState("");

  const dialogRef = useRef<HTMLDialogElement>(null);
  const isFirstLoad = useRef(true);
  const searchId = useId();
  const paymentSelectId = useId();
  const pickupCheckId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (payingOrder && !dialog.open) {
      dialog.showModal();
    } else if (!payingOrder && dialog.open) {
      dialog.close();
    }
  }, [payingOrder]);

  const fetchServiceEarnings = useCallback(
    async (nextDays: ServiceEarningsRangeDays) => {
      setEarningsLoading(true);
      setEarningsError("");
      try {
        const res = await fetch(
          `/api/dashboard/service-earnings?days=${nextDays}`,
          { cache: "no-store" },
        );
        if (!res.ok) {
          throw new Error("Gagal memuat grafik pendapatan layanan.");
        }
        const json = await res.json();
        setServiceEarnings(json.data as ServiceEarningsChartData);
      } catch (err) {
        setEarningsError(
          err instanceof Error
            ? err.message
            : "Gagal memuat grafik pendapatan layanan.",
        );
      } finally {
        setEarningsLoading(false);
      }
    },
    [],
  );

  function handleEarningsDaysChange(nextDays: ServiceEarningsRangeDays) {
    setEarningsDays(nextDays);
    void fetchServiceEarnings(nextDays);
  }

  const fetchDashboardData = useCallback(
    async (
      nextStatus: StatusFilter,
      nextPayment: PaymentFilter,
      nextSearch: string,
    ) => {
      setLoading(true);
      setErrorMsg("");
      try {
        const params = new URLSearchParams();
        params.set("limit", "50");
        if (nextStatus === "aktif") {
          params.set("scope", "active");
        } else {
          params.set("scope", "all");
          params.set("status", nextStatus);
        }
        if (nextPayment !== "semua") {
          params.set("paymentStatus", nextPayment);
        }
        if (nextSearch.trim()) {
          params.set("search", nextSearch.trim());
        }

        const [ordersRes, summaryRes] = await Promise.all([
          fetch(`/api/orders?${params.toString()}`, { cache: "no-store" }),
          fetch("/api/dashboard/summary", { cache: "no-store" }),
        ]);

        if (!ordersRes.ok || !summaryRes.ok) {
          throw new Error("Gagal memuat daftar cucian.");
        }

        const [ordersJson, summaryJson] = await Promise.all([
          ordersRes.json(),
          summaryRes.json(),
        ]);
        setOrders(ordersJson.data as DashboardOrderRow[]);
        setSummary(summaryJson.data as DashboardSummaryData);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : "Gagal memuat data dashboard.",
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void fetchDashboardData(statusFilter, paymentFilter, searchQuery);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [statusFilter, paymentFilter, searchQuery, fetchDashboardData]);

  async function handleAdvanceStatus(order: DashboardOrderRow) {
    const meta = getStatusMeta(order.status);
    if (!meta.nextStatus || busyOrderId) return;

    setBusyOrderId(order.id);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: meta.nextStatus }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error?.message || "Gagal memperbarui status.");
      }

      const nextMeta = getStatusMeta(meta.nextStatus);
      setFeedback(
        `${order.orderCode} (${order.customer.name}) diperbarui ke ${nextMeta.label}.`,
      );
      await fetchDashboardData(statusFilter, paymentFilter, searchQuery);
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memperbarui status.",
      );
    } finally {
      setBusyOrderId(null);
    }
  }

  function handleOpenPayment(order: DashboardOrderRow) {
    setPayingOrder(order);
    setPayMethod("tunai");
    setAlsoMarkPickedUp(order.status === "siap_diambil");
    setPayError("");
  }

  async function handleConfirmPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!payingOrder || paySubmitting) return;

    setPaySubmitting(true);
    setPayError("");
    try {
      const payRes = await fetch(
        `/api/invoices/${payingOrder.invoice.id}/payments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ method: payMethod }),
        },
      );
      const payBody = await payRes.json().catch(() => null);
      if (!payRes.ok) {
        throw new Error(
          payBody?.error?.message || "Gagal mencatat pembayaran.",
        );
      }

      let pickedUpNote = "";
      if (alsoMarkPickedUp && payingOrder.status === "siap_diambil") {
        const statusRes = await fetch(`/api/orders/${payingOrder.id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "sudah_diambil",
            note: `Diambil & lunas (${payMethod})`,
          }),
        });
        if (statusRes.ok) {
          pickedUpNote = " & Sudah Diambil";
        }
      }

      const methodLabel = payMethod === "tunai" ? "Tunai" : "Transfer";
      setFeedback(
        `${payingOrder.invoice.invoiceNumber} ditandai Lunas (${methodLabel})${pickedUpNote}.`,
      );
      setPayingOrder(null);
      await Promise.all([
        fetchDashboardData(statusFilter, paymentFilter, searchQuery),
        fetchServiceEarnings(earningsDays),
      ]);
      router.refresh();
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : "Gagal mencatat pembayaran.",
      );
    } finally {
      setPaySubmitting(false);
    }
  }

  function handleResetFilters() {
    setStatusFilter("aktif");
    setPaymentFilter("semua");
    setSearchQuery("");
  }

  const hasCustomFilter =
    statusFilter !== "aktif" ||
    paymentFilter !== "semua" ||
    searchQuery.trim() !== "";

  const todayFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    [],
  );

  return (
    <div>
      {/* HEADER */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="text-3xl font-semibold leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Dashboard Cucian Masuk
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {todayFormatted} • {outletName || "Ruang Cuci"} • Kelola antrean
            cucian dan pelunasan hari ini.
          </p>
        </div>

        <Link
          href="/cucian-baru"
          className="inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-semibold shadow-xs transition-colors"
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

      {/* KPI STRIP */}
      <section
        aria-label="Ringkasan operasional"
        className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <button
          type="button"
          aria-pressed={statusFilter === "aktif" && paymentFilter === "semua"}
          onClick={() => {
            setStatusFilter("aktif");
            setPaymentFilter("semua");
          }}
          className="flex flex-col gap-2 rounded-xl border px-5 py-4 text-left transition-colors hover:border-primary"
          style={{
            backgroundColor:
              statusFilter === "aktif" && paymentFilter === "semua"
                ? "var(--color-primary-soft)"
                : "var(--color-surface-elevated)",
            borderColor:
              statusFilter === "aktif" && paymentFilter === "semua"
                ? "var(--color-primary)"
                : "var(--color-border)",
          }}
        >
          <div className="flex w-full items-center justify-between">
            <span
              className="text-xs font-semibold"
              style={{ color: "var(--color-text-muted)" }}
            >
              Cucian Aktif
            </span>
            <WashingMachine
              className="size-4"
              style={{ color: "var(--color-primary-text)" }}
              aria-hidden="true"
            />
          </div>
          <div
            className="text-2xl font-semibold tabular-nums"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {summary.activeOrdersCount} pesanan
          </div>
          <span
            className="text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {summary.statusCounts.diterima} diterima •{" "}
            {summary.statusCounts.dicuci + summary.statusCounts.dikeringkan}{" "}
            diproses
          </span>
        </button>

        <button
          type="button"
          aria-pressed={statusFilter === "siap_diambil"}
          onClick={() => {
            setStatusFilter("siap_diambil");
            setPaymentFilter("semua");
          }}
          className="flex flex-col gap-2 rounded-xl border px-5 py-4 text-left transition-colors hover:border-primary"
          style={{
            backgroundColor:
              statusFilter === "siap_diambil"
                ? "var(--color-primary-soft)"
                : "var(--color-surface-elevated)",
            borderColor:
              statusFilter === "siap_diambil"
                ? "var(--color-primary)"
                : "var(--color-border)",
          }}
        >
          <div className="flex w-full items-center justify-between">
            <span
              className="text-xs font-semibold"
              style={{ color: "var(--color-text-muted)" }}
            >
              Siap Diambil
            </span>
            <PackageCheck
              className="size-4"
              style={{ color: "var(--color-success)" }}
              aria-hidden="true"
            />
          </div>
          <div
            className="text-2xl font-semibold tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-success-text)",
            }}
          >
            {summary.statusCounts.siap_diambil} pesanan
          </div>
          <span
            className="text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Menunggu pelanggan di rak
          </span>
        </button>

        <button
          type="button"
          aria-pressed={paymentFilter === "belum_lunas"}
          onClick={() => {
            setStatusFilter("aktif");
            setPaymentFilter("belum_lunas");
          }}
          className="flex flex-col gap-2 rounded-xl border px-5 py-4 text-left transition-colors hover:border-primary"
          style={{
            backgroundColor:
              paymentFilter === "belum_lunas"
                ? "var(--color-primary-soft)"
                : "var(--color-surface-elevated)",
            borderColor:
              paymentFilter === "belum_lunas"
                ? "var(--color-primary)"
                : "var(--color-border)",
          }}
        >
          <div className="flex w-full items-center justify-between">
            <span
              className="text-xs font-semibold"
              style={{ color: "var(--color-text-muted)" }}
            >
              Tagihan Belum Lunas
            </span>
            <Wallet
              className="size-4"
              style={{ color: "var(--color-accent-warm)" }}
              aria-hidden="true"
            />
          </div>
          <div
            className="text-2xl font-semibold tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-accent-text)",
            }}
          >
            {formatRupiah(summary.unpaidTotalAmount)}
          </div>
          <span
            className="text-xs"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {summary.unpaidOrdersCount} invoice belum dibayar
          </span>
        </button>

        <div
          className="flex flex-col gap-2 rounded-xl border px-5 py-4"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex w-full items-center justify-between">
            <span
              className="text-xs font-semibold"
              style={{ color: "var(--color-text-muted)" }}
            >
              Masuk Hari Ini
            </span>
            <CalendarCheck2
              className="size-4"
              style={{ color: "var(--color-primary-text)" }}
              aria-hidden="true"
            />
          </div>
          <div
            className="text-2xl font-semibold tabular-nums"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {summary.todayOrdersCount} pesanan
          </div>
          <span
            className="text-xs tabular-nums"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Pendapatan hari ini {formatRupiah(summary.todayRevenue)}
          </span>
        </div>
      </section>

      {/* MULTI-LINE SERVICE EARNINGS CHART */}
      <ServiceEarningsChart
        data={serviceEarnings}
        days={earningsDays}
        onDaysChange={handleEarningsDaysChange}
        loading={earningsLoading}
        error={earningsError}
        onRetry={() => void fetchServiceEarnings(earningsDays)}
      />

      {/* FEEDBACK / ERROR BANNERS */}
      {feedback ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--color-success-soft)",
            borderColor: "var(--color-success)",
            color: "var(--color-success-text)",
          }}
        >
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback("")}
            className="rounded-md border px-2.5 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border-strong)",
              color: "var(--color-text)",
            }}
          >
            Tutup
          </button>
        </div>
      ) : null}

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

      {/* FILTERS & SEARCH TOOLBAR */}
      <section
        aria-label="Filter dan pencarian pesanan"
        className="mb-5 flex flex-col gap-4 rounded-2xl border p-4 sm:p-5"
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter status cucian">
          {(
            [
              { id: "aktif", label: `Semua Aktif (${summary.activeOrdersCount})` },
              {
                id: "diterima",
                label: `Diterima (${summary.statusCounts.diterima})`,
              },
              { id: "dicuci", label: `Dicuci (${summary.statusCounts.dicuci})` },
              {
                id: "dikeringkan",
                label: `Disetrika (${summary.statusCounts.dikeringkan})`,
              },
              {
                id: "siap_diambil",
                label: `Siap Diambil (${summary.statusCounts.siap_diambil})`,
              },
              {
                id: "sudah_diambil",
                label: `Sudah Diambil (${summary.statusCounts.sudah_diambil})`,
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
                className="rounded-full border px-3 py-1.5 text-xs transition-colors"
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
                        fontWeight: 500,
                      }
                }
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <div className="relative">
            <label htmlFor={searchId} className="sr-only">
              Cari nama pelanggan atau kode pesanan
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              style={{ color: "var(--color-text-muted)" }}
              aria-hidden="true"
            />
            <input
              id={searchId}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pelanggan, kode pesanan (LDY-…), atau nomor HP…"
              className="w-full rounded-lg border py-2 pr-3 pl-9 text-sm outline-none transition-colors focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div>
            <label htmlFor={paymentSelectId} className="sr-only">
              Filter status pembayaran
            </label>
            <select
              id={paymentSelectId}
              value={paymentFilter}
              onChange={(e) =>
                setPaymentFilter(e.target.value as PaymentFilter)
              }
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            >
              <option value="semua">Semua Pembayaran</option>
              <option value="belum_lunas">Belum Lunas</option>
              <option value="lunas">Sudah Lunas</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-2 text-xs tabular-nums"
            style={{ color: "var(--color-text-muted)" }}
          >
            {loading ? (
              <LoaderCircle
                className="size-3.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : null}
            Menampilkan {orders.length} pesanan
          </span>
          {hasCustomFilter ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-md border px-3 py-1 text-xs font-semibold hover:bg-secondary"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border-strong)",
              }}
            >
              Reset Filter
            </button>
          ) : null}
        </div>
      </section>

      {/* ORDER LIST / EMPTY STATE */}
      {orders.length === 0 ? (
        <section
          className="flex flex-col items-center gap-3 rounded-2xl border px-6 py-12 text-center"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <Inbox
            className="size-8"
            style={{ color: "var(--color-text-muted)" }}
            aria-hidden="true"
          />
          <h2
            className="text-xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {hasCustomFilter
              ? "Tidak ada pesanan pada filter ini"
              : "Belum ada cucian aktif"}
          </h2>
          <p
            className="max-w-md text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {hasCustomFilter
              ? "Coba ubah kata kunci pencarian atau tampilkan kembali seluruh cucian aktif."
              : "Catat cucian masuk pertama Anda untuk mulai memantau status dan menerbitkan invoice otomatis."}
          </p>
          {hasCustomFilter ? (
            <button
              type="button"
              onClick={handleResetFilters}
              className="rounded-lg border px-4 py-2 text-xs font-semibold hover:bg-secondary"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border-strong)",
              }}
            >
              Tampilkan Semua Aktif
            </button>
          ) : (
            <Link
              href="/cucian-baru"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--color-text-inverse)",
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>Catat Cucian Baru</span>
            </Link>
          )}
        </section>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <section
            aria-label="Tabel daftar cucian"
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
                    <th className="px-4 py-3">Kode &amp; Pelanggan</th>
                    <th className="px-4 py-3">Layanan &amp; Berat</th>
                    <th className="px-4 py-3">Status Cucian</th>
                    <th className="px-4 py-3">Tagihan</th>
                    <th className="px-4 py-3">Estimasi</th>
                    <th className="px-4 py-3">Aksi Cepat</th>
                  </tr>
                </thead>
                <tbody
                  className="divide-y"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  {orders.map((order) => {
                    const meta = getStatusMeta(order.status);
                    const itemSummary = summarizeItems(order.items);
                    const dueToday = isSameLocalDay(order.estimatedDone);
                    const isBusy = busyOrderId === order.id;

                    return (
                      <tr
                        key={order.id}
                        className="align-top transition-colors hover:bg-secondary/45"
                      >
                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-0.5">
                            <Link
                              href={`/pesanan/${order.id}`}
                              className="font-mono text-xs font-semibold tabular-nums hover:underline"
                              style={{ color: "var(--color-primary-text)" }}
                            >
                              {order.orderCode}
                            </Link>
                            <span className="text-sm font-semibold">
                              {order.customer.name}
                            </span>
                            <span
                              className="font-mono text-xs tabular-nums"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              {order.customer.phone}
                            </span>
                            {order.notes ? (
                              <span
                                className="mt-1 inline-flex w-fit items-center gap-1 rounded px-2 py-0.5 text-xs"
                                style={{
                                  backgroundColor: "var(--color-accent-soft)",
                                  color: "var(--color-accent-text)",
                                }}
                              >
                                <StickyNote
                                  className="size-3 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{order.notes}</span>
                              </span>
                            ) : null}
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-medium">
                              {itemSummary.title}
                            </span>
                            <span
                              className="font-mono text-xs tabular-nums"
                              style={{ color: "var(--color-text-secondary)" }}
                            >
                              {itemSummary.qty}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <OrderStatusBadge status={order.status} compact />
                            <span
                              className="text-xs tabular-nums"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              Diubah {formatShortDateTime(order.updatedAt)}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              {formatRupiah(order.totalAmount)}
                            </span>
                            <PaymentStatusBadge status={order.paymentStatus} />
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-col gap-0.5">
                            <span
                              className="font-mono text-xs tabular-nums"
                              style={{
                                fontWeight: dueToday ? 600 : 400,
                                color: dueToday
                                  ? "var(--color-accent-text)"
                                  : "var(--color-text)",
                              }}
                            >
                              {formatShortDateTime(order.estimatedDone)}
                            </span>
                            <span
                              className="text-xs tabular-nums"
                              style={{ color: "var(--color-text-muted)" }}
                            >
                              Masuk {formatShortDateTime(order.intakeDate)}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex flex-wrap gap-2">
                            {meta.nextStatus && meta.nextActionLabel ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleAdvanceStatus(order)}
                                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors disabled:opacity-50"
                                style={{
                                  borderColor: "var(--color-primary)",
                                  backgroundColor: "var(--color-primary-soft)",
                                  color: "var(--color-primary-text)",
                                }}
                              >
                                {isBusy ? (
                                  <LoaderCircle
                                    className="size-3.5 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                  />
                                ) : null}
                                <span>{meta.nextActionLabel}</span>
                                <ChevronRight
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                              </button>
                            ) : null}

                            {order.paymentStatus === "belum_lunas" &&
                            order.status !== "dibatalkan" ? (
                              <button
                                type="button"
                                onClick={() => handleOpenPayment(order)}
                                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors"
                                style={{
                                  borderColor: "var(--color-accent-warm)",
                                  backgroundColor: "var(--color-accent-soft)",
                                  color: "var(--color-accent-text)",
                                }}
                              >
                                <Banknote
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                <span>Lunasi</span>
                              </button>
                            ) : null}

                            <Link
                              href={`/pesanan/${order.id}`}
                              className="inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors hover:bg-secondary"
                              style={{
                                borderColor: "var(--color-border-strong)",
                                backgroundColor: "var(--color-surface-elevated)",
                                color: "var(--color-text-secondary)",
                              }}
                            >
                              Invoice
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* MOBILE CARDS */}
          <section
            aria-label="Kartu daftar cucian"
            className="flex flex-col gap-3 md:hidden"
          >
            {orders.map((order) => {
              const meta = getStatusMeta(order.status);
              const itemSummary = summarizeItems(order.items);
              const isBusy = busyOrderId === order.id;

              return (
                <article
                  key={order.id}
                  className="flex flex-col gap-3 rounded-xl border p-4"
                  style={{
                    backgroundColor: "var(--color-surface-elevated)",
                    borderColor: "var(--color-border)",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        href={`/pesanan/${order.id}`}
                        className="font-mono text-xs font-semibold tabular-nums"
                        style={{ color: "var(--color-primary-text)" }}
                      >
                        {order.orderCode}
                      </Link>
                      <div className="text-base font-semibold">
                        {order.customer.name}
                      </div>
                      <div
                        className="font-mono text-xs tabular-nums"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {order.customer.phone}
                      </div>
                    </div>
                    <OrderStatusBadge status={order.status} compact />
                  </div>

                  <div
                    className="flex justify-between gap-3 border-y py-2.5 text-sm"
                    style={{ borderColor: "var(--color-border)" }}
                  >
                    <div>
                      <div className="font-medium">{itemSummary.title}</div>
                      <div
                        className="text-xs tabular-nums"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {itemSummary.qty} • Est.{" "}
                        {formatShortDateTime(order.estimatedDone)}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 text-right">
                      <span className="font-mono font-semibold tabular-nums">
                        {formatRupiah(order.totalAmount)}
                      </span>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  </div>

                  {order.notes ? (
                    <div
                      className="rounded px-2.5 py-1 text-xs"
                      style={{
                        backgroundColor: "var(--color-accent-soft)",
                        color: "var(--color-accent-text)",
                      }}
                    >
                      Catatan: {order.notes}
                    </div>
                  ) : null}

                  <div className="flex flex-wrap gap-2">
                    {meta.nextStatus && meta.nextActionLabel ? (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleAdvanceStatus(order)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50"
                        style={{
                          borderColor: "var(--color-primary)",
                          backgroundColor: "var(--color-primary-soft)",
                          color: "var(--color-primary-text)",
                        }}
                      >
                        <span>{meta.nextActionLabel}</span>
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </button>
                    ) : null}

                    {order.paymentStatus === "belum_lunas" &&
                    order.status !== "dibatalkan" ? (
                      <button
                        type="button"
                        onClick={() => handleOpenPayment(order)}
                        className="rounded-lg border px-3 py-2 text-xs font-semibold"
                        style={{
                          borderColor: "var(--color-accent-warm)",
                          backgroundColor: "var(--color-accent-soft)",
                          color: "var(--color-accent-text)",
                        }}
                      >
                        Lunasi
                      </button>
                    ) : null}

                    <Link
                      href={`/pesanan/${order.id}`}
                      className="rounded-lg border px-3 py-2 text-xs font-semibold"
                      style={{
                        borderColor: "var(--color-border-strong)",
                        backgroundColor: "var(--color-surface-elevated)",
                        color: "var(--color-text-secondary)",
                      }}
                    >
                      Invoice
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      {/* PAYMENT DIALOG */}
      <dialog
        ref={dialogRef}
        aria-labelledby="pay-dialog-title"
        onClose={() => setPayingOrder(null)}
        onCancel={(e) => {
          e.preventDefault();
          setPayingOrder(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setPayingOrder(null);
          }
        }}
        className="m-auto w-[min(460px,calc(100vw-2rem))] rounded-2xl border p-0 shadow-2xl backdrop:bg-slate-900/50 dark:backdrop:bg-black/70 backdrop:backdrop-blur-xs"
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderColor: "var(--color-border)",
          color: "var(--color-text)",
        }}
      >
        {payingOrder ? (
          <form
            onSubmit={handleConfirmPayment}
            className="flex flex-col gap-5 p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="pay-dialog-title"
                  className="text-xl font-semibold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Catat Pelunasan Tagihan
                </h2>
                <p
                  className="mt-1 font-mono text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {payingOrder.invoice.invoiceNumber} •{" "}
                  {payingOrder.customer.name}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog"
                onClick={() => setPayingOrder(null)}
                className="inline-flex size-8 items-center justify-center rounded-lg border hover:bg-secondary"
                style={{ borderColor: "var(--color-border-strong)" }}
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            {payError ? (
              <div
                role="alert"
                className="rounded-lg border px-3 py-2 text-xs"
                style={{
                  backgroundColor: "var(--color-danger-soft)",
                  borderColor: "var(--color-danger)",
                  color: "var(--color-danger-text)",
                }}
              >
                {payError}
              </div>
            ) : null}

            <div
              className="flex items-center justify-between rounded-xl border p-4"
              style={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
              }}
            >
              <span
                className="text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                Total tagihan
              </span>
              <span
                className="text-2xl font-semibold tabular-nums"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {formatRupiah(payingOrder.totalAmount)}
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-sm font-semibold">
                Metode Pembayaran di Tempat
              </span>
              <div className="flex gap-3">
                <button
                  type="button"
                  aria-pressed={payMethod === "tunai"}
                  onClick={() => setPayMethod("tunai")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors"
                  style={
                    payMethod === "tunai"
                      ? {
                          borderColor: "var(--color-primary)",
                          backgroundColor: "var(--color-primary-soft)",
                          color: "var(--color-primary-text)",
                        }
                      : {
                          borderColor: "var(--color-border-strong)",
                          backgroundColor: "var(--color-bg)",
                          color: "var(--color-text-secondary)",
                        }
                  }
                >
                  <Banknote className="size-4" aria-hidden="true" />
                  <span>Tunai</span>
                </button>
                <button
                  type="button"
                  aria-pressed={payMethod === "transfer"}
                  onClick={() => setPayMethod("transfer")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors"
                  style={
                    payMethod === "transfer"
                      ? {
                          borderColor: "var(--color-primary)",
                          backgroundColor: "var(--color-primary-soft)",
                          color: "var(--color-primary-text)",
                        }
                      : {
                          borderColor: "var(--color-border-strong)",
                          backgroundColor: "var(--color-bg)",
                          color: "var(--color-text-secondary)",
                        }
                  }
                >
                  <Landmark className="size-4" aria-hidden="true" />
                  <span>Transfer</span>
                </button>
              </div>
            </div>

            {payingOrder.status === "siap_diambil" ? (
              <label
                htmlFor={pickupCheckId}
                className="flex cursor-pointer items-center gap-2 text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                <input
                  id={pickupCheckId}
                  type="checkbox"
                  checked={alsoMarkPickedUp}
                  onChange={(e) => setAlsoMarkPickedUp(e.target.checked)}
                  style={{ accentColor: "var(--color-primary)" }}
                />
                <span>Sekaligus tandai cucian sudah diambil pelanggan</span>
              </label>
            ) : null}

            <div
              className="flex justify-end gap-2 border-t pt-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              <button
                type="button"
                onClick={() => setPayingOrder(null)}
                className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-secondary"
                style={{ borderColor: "var(--color-border-strong)" }}
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={paySubmitting}
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60"
                style={{
                  backgroundColor: "var(--color-primary)",
                  borderColor: "var(--color-primary)",
                  color: "var(--color-text-inverse)",
                }}
              >
                {paySubmitting ? (
                  <LoaderCircle
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <Check className="size-4" aria-hidden="true" />
                )}
                <span>Konfirmasi Lunas</span>
              </button>
            </div>
          </form>
        ) : null}
      </dialog>
    </div>
  );
}
