"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Landmark,
  LoaderCircle,
  Printer,
  Share2,
  XCircle,
} from "lucide-react";
import {
  canTransitionOrderStatus,
  type OrderStatus,
  type PaymentMethod,
} from "@/lib/laundry";
import { RuangCuciBrandMark } from "@/components/ruang-cuci/brand-mark";
import {
  formatDateTime,
  formatPaymentMethodLabel,
  formatQty,
  formatRupiah,
  getStatusMeta,
  getStatusStageIndex,
  WORKFLOW_STAGES,
} from "@/components/ruang-cuci/formatters";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/ruang-cuci/status-badges";

export interface OrderDetailData {
  id: string;
  orderCode: string;
  status: string;
  intakeDate: string;
  estimatedDone: string | null;
  completedAt: string | null;
  totalAmount: number;
  paymentStatus: string;
  notes: string | null;
  staffName: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    address: string | null;
    notes: string | null;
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
  statusHistory: Array<{
    id: string;
    status: string;
    note: string | null;
    createdAt: string;
    changedByName: string;
  }>;
  invoice: {
    id: string;
    invoiceNumber: string;
    issuedAt: string;
    totalAmount: number;
    paymentStatus: string;
    paidAt: string | null;
    payments: Array<{
      id: string;
      amount: number;
      method: string;
      paidAt: string;
      receivedByName: string;
    }>;
  };
}

export interface OrderSwitcherItem {
  id: string;
  orderCode: string;
  customerName: string;
  status: string;
}

export interface OutletInfo {
  name: string;
  address: string;
  phone: string;
  invoiceFooter: string | null;
}

export function PesananDetailClient({
  initialOrder,
  recentOrders,
  outlet,
}: {
  initialOrder: OrderDetailData;
  recentOrders: OrderSwitcherItem[];
  outlet: OutletInfo;
}) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderDetailData>(initialOrder);
  const [statusNote, setStatusNote] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("tunai");
  const [busyAction, setBusyAction] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");

  const cancelDialogRef = useRef<HTMLDialogElement>(null);
  const statusNoteId = useId();
  const cancelReasonId = useId();

  useEffect(() => {
    const dialog = cancelDialogRef.current;
    if (!dialog) return;
    if (cancelDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!cancelDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [cancelDialogOpen]);

  async function refreshOrder() {
    const res = await fetch(`/api/orders/${order.id}`, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setOrder(json.data as OrderDetailData);
    }
    router.refresh();
  }

  async function handleTransitionStatus(targetStatus: OrderStatus, note?: string) {
    if (busyAction) return;
    setBusyAction(true);
    setErrorMsg("");
    setToastMsg("");
    try {
      const res = await fetch(`/api/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: targetStatus,
          note: note?.trim() || undefined,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error?.message || "Gagal memperbarui status.");
      }
      setOrder(body.data as OrderDetailData);
      setStatusNote("");
      const meta = getStatusMeta(targetStatus);
      setToastMsg(`Status ${order.orderCode} diperbarui menjadi ${meta.label}.`);
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memperbarui status.",
      );
    } finally {
      setBusyAction(false);
    }
  }

  async function handleConfirmCancel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await handleTransitionStatus(
      "dibatalkan",
      cancelReason.trim() || "Pesanan dibatalkan oleh staff",
    );
    setCancelReason("");
    setCancelDialogOpen(false);
  }

  async function handleMarkPaid() {
    if (busyAction) return;
    setBusyAction(true);
    setErrorMsg("");
    setToastMsg("");
    try {
      const res = await fetch(`/api/invoices/${order.invoice.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentStatus: "lunas",
          method: payMethod,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error?.message || "Gagal menandai lunas.");
      }
      await refreshOrder();
      setToastMsg(
        `${order.invoice.invoiceNumber} ditandai Lunas (${formatPaymentMethodLabel(payMethod)}).`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal mencatat pembayaran.",
      );
    } finally {
      setBusyAction(false);
    }
  }

  async function handleRevertUnpaid() {
    if (busyAction) return;
    setBusyAction(true);
    setErrorMsg("");
    setToastMsg("");
    try {
      const res = await fetch(`/api/invoices/${order.invoice.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "belum_lunas" }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          body?.error?.message || "Gagal mengembalikan status pembayaran.",
        );
      }
      await refreshOrder();
      setToastMsg(
        `${order.invoice.invoiceNumber} dikembalikan ke Belum Lunas.`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memperbarui pembayaran.",
      );
    } finally {
      setBusyAction(false);
    }
  }

  function handleCopyInvoiceText() {
    const latestPayment =
      order.invoice.payments[order.invoice.payments.length - 1];
    const payLabel =
      order.paymentStatus === "lunas"
        ? latestPayment
          ? `LUNAS (${formatPaymentMethodLabel(latestPayment.method)})`
          : "LUNAS"
        : "BELUM LUNAS";
    const text = [
      outlet.name || "Ruang Cuci",
      `Invoice: ${order.invoice.invoiceNumber}`,
      `Kode Pesanan: ${order.orderCode}`,
      `Pelanggan: ${order.customer.name}`,
      `Total: ${formatRupiah(order.totalAmount)} (${payLabel})`,
      `Estimasi Selesai: ${formatDateTime(order.estimatedDone)}`,
      `Lacak status cucian Anda di: ${typeof window !== "undefined" ? `${window.location.origin}/lacak?code=${order.orderCode}` : "/lacak"}`,
    ].join("\n");
    navigator.clipboard?.writeText(text).catch(() => {});
    setToastMsg("Ringkasan invoice & kode lacak disalin ke clipboard.");
  }

  const currentStage = getStatusMeta(order.status);
  const stageIndex = getStatusStageIndex(order.status);
  const isCancelled = order.status === "dibatalkan";
  const nextStatus = currentStage.nextStatus;
  const nextStageMeta = nextStatus ? getStatusMeta(nextStatus) : null;
  const canCancel = canTransitionOrderStatus(
    order.status as OrderStatus,
    "dibatalkan",
  );
  const latestPayment =
    order.invoice.payments[order.invoice.payments.length - 1] ?? null;
  const historyNewestFirst = [...order.statusHistory].reverse();

  return (
    <div>
      {/* HEADER */}
      <div className="mb-5 print:hidden">
        <Link
          href="/dashboard"
          className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors hover:text-primary"
          style={{ color: "var(--color-text-secondary)" }}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          <span>Kembali ke Dashboard</span>
        </Link>
        <h1
          className="text-3xl font-semibold leading-tight tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Detail Pesanan &amp; Invoice
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Perbarui tahap cucian, catat pelunasan di tempat, pantau riwayat
          status, dan cetak invoice resmi.
        </p>
      </div>

      {/* RECENT ORDER SWITCHER */}
      {recentOrders.length > 1 ? (
        <div
          className="mb-6 flex flex-wrap gap-2 print:hidden"
          role="navigation"
          aria-label="Pesanan terbaru"
        >
          {recentOrders.map((item) => {
            const active = item.id === order.id;
            return (
              <Link
                key={item.id}
                href={`/pesanan/${item.id}`}
                aria-current={active ? "page" : undefined}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors hover:border-primary"
                style={
                  active
                    ? {
                        borderColor: "var(--color-primary)",
                        backgroundColor: "var(--color-primary-soft)",
                        color: "var(--color-primary-text)",
                        fontWeight: 600,
                      }
                    : {
                        borderColor: "var(--color-border)",
                        backgroundColor: "var(--color-surface-elevated)",
                        color: "var(--color-text-secondary)",
                        fontWeight: 500,
                      }
                }
              >
                <span className="font-mono tabular-nums">{item.orderCode}</span>
                <span>•</span>
                <span>{item.customerName}</span>
              </Link>
            );
          })}
        </div>
      ) : null}

      {/* TOAST & ERROR */}
      {toastMsg ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm print:hidden"
          style={{
            backgroundColor: "var(--color-success-soft)",
            borderColor: "var(--color-success)",
            color: "var(--color-success-text)",
          }}
        >
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMsg("")}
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
          className="mb-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm print:hidden"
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

      <div className="grid items-start gap-6 lg:grid-cols-[1.2fr_0.95fr] print:block">
        {/* LEFT COLUMN: OPERATIONAL CONTROLS (HIDDEN ON PRINT) */}
        <div className="flex flex-col gap-6 print:hidden">
          {/* ORDER IDENTITY & CUSTOMER */}
          <section
            className="flex flex-col gap-5 rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div
                  className="font-mono text-lg font-semibold tabular-nums"
                  style={{ color: "var(--color-primary-text)" }}
                >
                  {order.orderCode}
                </div>
                <div
                  className="mt-1 text-xs tabular-nums"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Masuk {formatDateTime(order.intakeDate)} • Estimasi selesai{" "}
                  {formatDateTime(order.estimatedDone)}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <OrderStatusBadge status={order.status} />
                <PaymentStatusBadge
                  status={order.paymentStatus}
                  method={latestPayment?.method}
                />
              </div>
            </div>

            <div
              className="flex flex-wrap justify-between gap-4 rounded-xl p-4"
              style={{ backgroundColor: "var(--color-surface)" }}
            >
              <div className="flex flex-col gap-0.5">
                <span
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Pelanggan
                </span>
                <strong className="text-base">{order.customer.name}</strong>
                <span
                  className="font-mono text-xs tabular-nums"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {order.customer.phone}
                </span>
                {order.customer.address ? (
                  <span
                    className="text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {order.customer.address}
                  </span>
                ) : null}
              </div>

              {order.notes ? (
                <div
                  className="self-start rounded-lg px-3 py-2 text-xs font-medium"
                  style={{
                    backgroundColor: "var(--color-accent-soft)",
                    color: "var(--color-accent-text)",
                  }}
                >
                  Catatan: {order.notes}
                </div>
              ) : null}
            </div>
          </section>

          {/* STATUS WORKFLOW CONTROL */}
          <section
            aria-labelledby="status-control-heading"
            className="flex flex-col gap-5 rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="status-control-heading"
                className="text-xl font-semibold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Manajemen Status Cucian
              </h2>
              {canCancel ? (
                <button
                  type="button"
                  disabled={busyAction}
                  onClick={() => setCancelDialogOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-danger-soft)",
                    borderColor: "var(--color-danger)",
                    color: "var(--color-danger-text)",
                  }}
                >
                  <XCircle className="size-3.5" aria-hidden="true" />
                  <span>Batalkan Pesanan</span>
                </button>
              ) : null}
            </div>

            <div className="grid gap-2 sm:grid-cols-5">
              {WORKFLOW_STAGES.map((stage, idx) => {
                const isDone = !isCancelled && idx < stageIndex;
                const isCurrent = !isCancelled && idx === stageIndex;
                const isNextStep =
                  !isCancelled && stage.id === nextStatus;

                return (
                  <button
                    key={stage.id}
                    type="button"
                    disabled={!isNextStep || busyAction}
                    onClick={() =>
                      isNextStep &&
                      handleTransitionStatus(stage.id, statusNote)
                    }
                    className="flex flex-col gap-1 rounded-lg border p-3 text-left transition-colors disabled:cursor-default"
                    style={
                      isCurrent
                        ? {
                            borderColor: "var(--color-primary)",
                            backgroundColor: "var(--color-primary-soft)",
                            color: "var(--color-primary-text)",
                          }
                        : isDone
                          ? {
                              borderColor:
                                "color-mix(in srgb, var(--color-success) 45%, transparent)",
                              backgroundColor: "var(--color-success-soft)",
                              color: "var(--color-success-text)",
                            }
                          : {
                              borderColor: isNextStep
                                ? "var(--color-primary)"
                                : "var(--color-border)",
                              backgroundColor: "var(--color-bg)",
                              color: isNextStep
                                ? "var(--color-text)"
                                : "var(--color-text-muted)",
                              opacity: isNextStep ? 1 : 0.65,
                            }
                    }
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-mono text-xs">{stage.step}</span>
                      {isDone || isCurrent ? (
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                      ) : null}
                    </div>
                    <span className="text-xs font-semibold">
                      {stage.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {!isCancelled ? (
              nextStageMeta ? (
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={statusNoteId}
                      className="text-xs font-semibold"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      Catatan perubahan status (opsional, tampil di riwayat)
                    </label>
                    <input
                      id={statusNoteId}
                      type="text"
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Mis. Sudah diletakkan di rak B-04, siap diambil"
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                      style={{
                        backgroundColor: "var(--color-bg)",
                        borderColor: "var(--color-border-strong)",
                      }}
                    />
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() =>
                        nextStatus &&
                        handleTransitionStatus(nextStatus, statusNote)
                      }
                      className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
                      style={{
                        backgroundColor: "var(--color-primary)",
                        borderColor: "var(--color-primary)",
                        color: "var(--color-text-inverse)",
                      }}
                    >
                      {busyAction ? (
                        <LoaderCircle
                          className="size-4 animate-spin motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>Lanjut ke {nextStageMeta.label}</span>
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="text-xs font-medium"
                  style={{ color: "var(--color-success-text)" }}
                >
                  Cucian telah mencapai tahap akhir (Sudah Diambil pada{" "}
                  {formatDateTime(order.completedAt)}).
                </div>
              )
            ) : (
              <div
                className="text-sm font-medium"
                style={{ color: "var(--color-danger-text)" }}
              >
                Pesanan ini berstatus Dibatalkan dan tidak dapat dilanjutkan
                lagi.
              </div>
            )}
          </section>

          {/* PAYMENT RECORDING */}
          <section
            aria-labelledby="payment-heading"
            className="flex flex-col gap-5 rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <h2
              id="payment-heading"
              className="text-xl font-semibold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Catatan Pembayaran
            </h2>

            {order.paymentStatus === "lunas" ? (
              <div
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
                style={{
                  backgroundColor: "var(--color-success-soft)",
                  borderColor: "var(--color-success)",
                }}
              >
                <div className="flex items-start gap-3">
                  <BadgeCheck
                    className="size-6 shrink-0"
                    style={{ color: "var(--color-success-text)" }}
                    aria-hidden="true"
                  />
                  <div>
                    <strong
                      className="text-sm"
                      style={{ color: "var(--color-success-text)" }}
                    >
                      Lunas
                      {latestPayment
                        ? ` • ${formatPaymentMethodLabel(latestPayment.method)}`
                        : ""}{" "}
                      ({formatRupiah(order.totalAmount)})
                    </strong>
                    <div
                      className="mt-1 text-xs"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {latestPayment
                        ? `Diterima oleh ${latestPayment.receivedByName} pada ${formatDateTime(latestPayment.paidAt)}`
                        : `Dilunasi pada ${formatDateTime(order.invoice.paidAt)}`}
                    </div>
                  </div>
                </div>
                {!isCancelled ? (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={handleRevertUnpaid}
                    className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
                    style={{
                      backgroundColor: "var(--color-surface-elevated)",
                      borderColor: "var(--color-border-strong)",
                    }}
                  >
                    Batalkan Status Lunas
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div
                  className="flex items-center justify-between rounded-lg px-4 py-3"
                  style={{
                    backgroundColor: "var(--color-accent-soft)",
                    color: "var(--color-accent-text)",
                  }}
                >
                  <span className="text-sm font-medium">
                    Tagihan belum dibayar
                  </span>
                  <strong className="font-mono text-base tabular-nums">
                    {formatRupiah(order.totalAmount)}
                  </strong>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    aria-pressed={payMethod === "tunai"}
                    onClick={() => setPayMethod("tunai")}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold"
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
                    <span>Tunai di Kasir</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={payMethod === "transfer"}
                    onClick={() => setPayMethod("transfer")}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold"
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
                    <span>Transfer Manual</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isCancelled || busyAction}
                  onClick={handleMarkPaid}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    borderColor: "var(--color-primary)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  <span>
                    Tandai Lunas ({formatPaymentMethodLabel(payMethod)})
                  </span>
                </button>
              </div>
            )}
          </section>

          {/* STATUS HISTORY TIMELINE */}
          <section
            aria-labelledby="history-heading"
            className="flex flex-col gap-5 rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <h2
              id="history-heading"
              className="text-xl font-semibold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Riwayat Perubahan Status
            </h2>

            <ol className="flex flex-col gap-4">
              {historyNewestFirst.map((log, idx) => {
                const logMeta = getStatusMeta(log.status);
                return (
                  <li
                    key={log.id}
                    className="flex gap-3"
                    style={{
                      paddingBottom:
                        idx < historyNewestFirst.length - 1 ? "1rem" : 0,
                      borderBottom:
                        idx < historyNewestFirst.length - 1
                          ? "1px solid var(--color-border)"
                          : "none",
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="mt-1.5 size-3 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          idx === 0
                            ? "var(--color-primary)"
                            : "var(--color-border-strong)",
                      }}
                    />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm">{logMeta.label}</strong>
                        <span
                          className="font-mono text-xs tabular-nums"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {formatDateTime(log.createdAt)}
                        </span>
                      </div>
                      {log.note ? (
                        <p
                          className="text-xs"
                          style={{ color: "var(--color-text-secondary)" }}
                        >
                          {log.note}
                        </p>
                      ) : null}
                      <span
                        className="text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Oleh {log.changedByName}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* RIGHT COLUMN: OFFICIAL PRINTABLE INVOICE */}
        <aside
          aria-label="Pratinjau invoice resmi"
          className="flex flex-col gap-4 lg:sticky lg:top-6 print:static print:mx-auto print:max-w-lg"
        >
          <div
            className="flex flex-col gap-5 rounded-2xl border p-6 shadow-xs print:border-0 print:shadow-none"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border-strong)",
            }}
          >
            {/* OUTLET HEADER */}
            <div
              className="flex items-start justify-between gap-3 border-b border-dashed pb-4"
              style={{ borderColor: "var(--color-border-strong)" }}
            >
              <div className="flex items-start gap-3">
                <RuangCuciBrandMark size={28} />
                <div>
                  <div
                    className="text-base font-semibold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {outlet.name || "Ruang Cuci"}
                  </div>
                  {outlet.address ? (
                    <div
                      className="mt-0.5 text-xs"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      {outlet.address}
                    </div>
                  ) : null}
                  {outlet.phone ? (
                    <div
                      className="font-mono text-xs tabular-nums"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Telp / WA: {outlet.phone}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="text-right">
                <div
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Invoice
                </div>
                <div className="font-mono text-xs font-semibold tabular-nums">
                  {order.invoice.invoiceNumber}
                </div>
              </div>
            </div>

            {/* BILL TO & TRACKING META */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="flex flex-col gap-0.5">
                <span style={{ color: "var(--color-text-muted)" }}>
                  Ditagihkan kepada
                </span>
                <strong className="text-sm">{order.customer.name}</strong>
                <span
                  className="font-mono tabular-nums"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  {order.customer.phone}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 text-right">
                <span style={{ color: "var(--color-text-muted)" }}>
                  Kode Lacak
                </span>
                <strong
                  className="font-mono text-sm tabular-nums"
                  style={{ color: "var(--color-primary-text)" }}
                >
                  {order.orderCode}
                </strong>
                <span style={{ color: "var(--color-text-secondary)" }}>
                  Est. {formatDateTime(order.estimatedDone)}
                </span>
              </div>
            </div>

            {/* ITEMIZED TABLE */}
            <div
              className="flex flex-col gap-3 border-y py-3.5"
              style={{ borderColor: "var(--color-border)" }}
            >
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-3 text-sm"
                >
                  <div>
                    <div className="font-medium">{item.serviceName}</div>
                    <div
                      className="font-mono text-xs tabular-nums"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {formatQty(item.qty, item.unit)} ×{" "}
                      {formatRupiah(item.unitPrice)}
                    </div>
                  </div>
                  <span className="font-mono font-semibold tabular-nums">
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* GRAND TOTAL & STAMP */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <div
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Total Tagihan
                </div>
                <div
                  className="text-2xl font-semibold tabular-nums"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {formatRupiah(order.totalAmount)}
                </div>
              </div>

              <div
                className="rounded-lg border-2 px-3.5 py-2 text-center font-mono text-xs font-bold tracking-wider"
                style={
                  order.paymentStatus === "lunas"
                    ? {
                        borderColor: "var(--color-success)",
                        backgroundColor: "var(--color-success-soft)",
                        color: "var(--color-success-text)",
                      }
                    : {
                        borderColor: "var(--color-accent-warm)",
                        backgroundColor: "var(--color-accent-soft)",
                        color: "var(--color-accent-text)",
                      }
                }
              >
                {order.paymentStatus === "lunas"
                  ? latestPayment
                    ? `LUNAS (${formatPaymentMethodLabel(latestPayment.method).toUpperCase()})`
                    : "LUNAS"
                  : "BELUM LUNAS"}
              </div>
            </div>

            {/* TRACKING NOTICE */}
            <div
              className="rounded-lg p-3 text-xs leading-relaxed"
              style={{
                backgroundColor: "var(--color-surface)",
                color: "var(--color-text-secondary)",
              }}
            >
              Pantau status cucian kapan saja tanpa login di halaman{" "}
              <strong>/lacak</strong> dengan memasukkan kode{" "}
              <span className="font-mono font-semibold text-foreground">
                {order.orderCode}
              </span>{" "}
              dan nomor HP terdaftar.
            </div>

            <div
              className="border-t border-dashed pt-2.5 text-center text-xs"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-text-muted)",
              }}
            >
              {outlet.invoiceFooter ||
                "Terima kasih telah mencuci di Ruang Cuci."}
            </div>
          </div>

          {/* INVOICE ACTIONS */}
          <div className="grid grid-cols-2 gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold"
              style={{
                backgroundColor: "var(--color-primary)",
                borderColor: "var(--color-primary)",
                color: "var(--color-text-inverse)",
              }}
            >
              <Printer className="size-4" aria-hidden="true" />
              <span>Cetak / PDF</span>
            </button>
            <button
              type="button"
              onClick={handleCopyInvoiceText}
              className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-secondary"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border-strong)",
              }}
            >
              <Share2 className="size-4" aria-hidden="true" />
              <span>Salin Info</span>
            </button>
          </div>
        </aside>
      </div>

      {/* CANCEL ORDER DIALOG */}
      <dialog
        ref={cancelDialogRef}
        aria-labelledby="cancel-dialog-title"
        onClose={() => setCancelDialogOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          setCancelDialogOpen(false);
        }}
        className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-2xl border p-0 shadow-2xl backdrop:bg-slate-900/50 dark:backdrop:bg-black/70 backdrop:backdrop-blur-xs"
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderColor: "var(--color-border)",
          color: "var(--color-text)",
        }}
      >
        <form onSubmit={handleConfirmCancel} className="flex flex-col gap-4 p-6">
          <h2
            id="cancel-dialog-title"
            className="text-xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Batalkan pesanan {order.orderCode}?
          </h2>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Pesanan yang dibatalkan akan tercatat pada riwayat dan tidak lagi
            tampil di daftar cucian aktif.
          </p>
          <div className="flex flex-col gap-1">
            <label htmlFor={cancelReasonId} className="text-xs font-semibold">
              Alasan pembatalan (opsional)
            </label>
            <input
              id={cancelReasonId}
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Mis. Pelanggan salah pilih layanan"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCancelDialogOpen(false)}
              className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-secondary"
              style={{ borderColor: "var(--color-border-strong)" }}
            >
              Kembali
            </button>
            <button
              type="submit"
              disabled={busyAction}
              className="rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60"
              style={{
                backgroundColor: "var(--color-danger)",
                borderColor: "var(--color-danger)",
                color: "var(--color-text-inverse)",
              }}
            >
              Ya, Batalkan
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
