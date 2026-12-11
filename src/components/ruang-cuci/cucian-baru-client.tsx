"use client";

import {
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
  ArrowLeft,
  BadgeCheck,
  Banknote,
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  Landmark,
  LoaderCircle,
  Minus,
  Plus,
  Trash2,
  UserPlus,
} from "lucide-react";
import type { PaymentMethod } from "@/lib/laundry";
import {
  formatDateTime,
  formatQty,
  formatRupiah,
} from "@/components/ruang-cuci/formatters";

export interface IntakeCustomerOption {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  notes: string | null;
}

export interface IntakeServiceOption {
  id: string;
  name: string;
  unit: "kg" | "pcs";
  price: number;
  estimatedDays: number;
}

interface OrderDraftRow {
  rowId: string;
  serviceId: string;
  qty: number;
}

interface CreatedOrderSummary {
  id: string;
  orderCode: string;
  invoiceNumber: string;
  customerName: string;
  totalAmount: number;
  estimatedDone: string | null;
  paymentStatus: string;
}

const NOTE_PRESETS = [
  "Jangan pakai pewangi",
  "Pisahkan baju putih",
  "Lipat rapi",
  "Cek noda kerah",
];

function computeDateString(addDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + addDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function CucianBaruClient({
  initialCustomers,
  activeServices,
  preselectedCustomerId,
}: {
  initialCustomers: IntakeCustomerOption[];
  activeServices: IntakeServiceOption[];
  preselectedCustomerId: string;
}) {
  const router = useRouter();
  const [customers, setCustomers] =
    useState<IntakeCustomerOption[]>(initialCustomers);
  const [customerMode, setCustomerMode] = useState<"existing" | "new">(
    initialCustomers.length > 0 ? "existing" : "new",
  );
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState(
    preselectedCustomerId &&
      initialCustomers.some((c) => c.id === preselectedCustomerId)
      ? preselectedCustomerId
      : (initialCustomers[0]?.id ?? ""),
  );

  // Inline new customer fields
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newPrefNote, setNewPrefNote] = useState("");
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [customerError, setCustomerError] = useState("");

  // Service rows
  const [items, setItems] = useState<OrderDraftRow[]>(() => {
    if (activeServices.length === 0) return [];
    const first = activeServices[0];
    return [
      {
        rowId: "row-initial",
        serviceId: first.id,
        qty: first.unit === "kg" ? 2 : 1,
      },
    ];
  });

  const [estDate, setEstDate] = useState(() =>
    computeDateString(activeServices[0]?.estimatedDays ?? 2),
  );
  const [estTime, setEstTime] = useState("17:00");
  const [orderNotes, setOrderNotes] = useState(() => {
    const pre = initialCustomers.find((c) => c.id === preselectedCustomerId);
    return pre?.notes ?? initialCustomers[0]?.notes ?? "";
  });
  const [initialPayment, setInitialPayment] = useState<"belum_lunas" | "lunas">(
    "belum_lunas",
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("tunai");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderSummary | null>(
    null,
  );
  const [copiedMsg, setCopiedMsg] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const custSearchId = useId();
  const newNameId = useId();
  const newPhoneId = useId();
  const newAddrId = useId();
  const newNoteId = useId();
  const estDateId = useId();
  const estTimeId = useId();
  const orderNotesId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (createdOrder && !dialog.open) {
      dialog.showModal();
    } else if (!createdOrder && dialog.open) {
      dialog.close();
    }
  }, [createdOrder]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.notes && c.notes.toLowerCase().includes(q)),
    );
  }, [customers, customerSearch]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId],
  );

  const enrichedItems = useMemo(() => {
    return items
      .map((row) => {
        const svc = activeServices.find((s) => s.id === row.serviceId);
        if (!svc) return null;
        const step = svc.unit === "kg" ? 0.5 : 1;
        const safeQty = Number.isFinite(row.qty) && row.qty > 0 ? row.qty : step;
        return {
          ...row,
          service: svc,
          step,
          subtotal: Math.round(safeQty * svc.price),
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }, [items, activeServices]);

  const grandTotal = useMemo(
    () => enrichedItems.reduce((sum, i) => sum + i.subtotal, 0),
    [enrichedItems],
  );

  const maxEstDays = useMemo(() => {
    if (enrichedItems.length === 0) return 2;
    return Math.max(...enrichedItems.map((i) => i.service.estimatedDays));
  }, [enrichedItems]);

  function handleSelectCustomer(cust: IntakeCustomerOption) {
    setSelectedCustomerId(cust.id);
    if (cust.notes) {
      setOrderNotes(cust.notes);
    }
    setSubmitError("");
  }

  async function handleSaveNewCustomer() {
    if (savingCustomer) return;
    if (!newName.trim() || newPhone.replace(/\D/g, "").length < 8) {
      setCustomerError(
        "Nama pelanggan dan nomor HP (minimal 8 digit) wajib diisi.",
      );
      return;
    }

    setSavingCustomer(true);
    setCustomerError("");
    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          phone: newPhone.trim(),
          address: newAddress.trim() || null,
          notes: newPrefNote.trim() || null,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error?.message || "Gagal menyimpan pelanggan.");
      }

      const created = body.data as IntakeCustomerOption;
      setCustomers((prev) => [created, ...prev]);
      setSelectedCustomerId(created.id);
      if (created.notes) {
        setOrderNotes(created.notes);
      }
      setNewName("");
      setNewPhone("");
      setNewAddress("");
      setNewPrefNote("");
      setCustomerMode("existing");
      setSubmitError("");
    } catch (err) {
      setCustomerError(
        err instanceof Error ? err.message : "Gagal menyimpan pelanggan.",
      );
    } finally {
      setSavingCustomer(false);
    }
  }

  function handleAddServiceItem(svc: IntakeServiceOption) {
    setSubmitError("");
    const step = svc.unit === "kg" ? 0.5 : 1;
    const defaultQty = svc.unit === "kg" ? 2 : 1;
    const existing = items.find((i) => i.serviceId === svc.id);
    if (existing) {
      setItems((prev) =>
        prev.map((i) =>
          i.serviceId === svc.id
            ? { ...i, qty: Number((i.qty + step).toFixed(2)) }
            : i,
        ),
      );
      return;
    }
    const nextItems = [
      ...items,
      { rowId: `row-${svc.id}`, serviceId: svc.id, qty: defaultQty },
    ];
    setItems(nextItems);
    const nextMax = Math.max(
      ...nextItems.map(
        (r) =>
          activeServices.find((s) => s.id === r.serviceId)?.estimatedDays ??
          svc.estimatedDays,
      ),
    );
    setEstDate(computeDateString(nextMax));
  }

  function handleStepQty(rowId: string, delta: number, minStep: number) {
    setItems((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId) return row;
        const next = Number((row.qty + delta).toFixed(2));
        return { ...row, qty: Math.max(minStep, Math.min(500, next)) };
      }),
    );
  }

  function handleQtyChange(rowId: string, raw: string, minStep: number) {
    const parsed = parseFloat(raw);
    setItems((prev) =>
      prev.map((row) =>
        row.rowId === rowId
          ? {
              ...row,
              qty: Number.isFinite(parsed) && parsed > 0 ? parsed : minStep,
            }
          : row,
      ),
    );
  }

  function handleRemoveItem(rowId: string) {
    setItems((prev) => prev.filter((r) => r.rowId !== rowId));
  }

  function handleAppendNote(preset: string) {
    setOrderNotes((prev) => {
      if (prev.toLowerCase().includes(preset.toLowerCase())) return prev;
      return prev.trim() ? `${prev.trim()}, ${preset}` : preset;
    });
  }

  async function handleSaveOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    if (!selectedCustomer) {
      setSubmitError(
        "Pilih pelanggan lama atau simpan pelanggan baru terlebih dahulu.",
      );
      return;
    }
    if (enrichedItems.length === 0) {
      setSubmitError("Tambahkan minimal satu layanan cucian.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    setCopiedMsg(false);

    try {
      const estimatedDoneIso = estDate
        ? new Date(`${estDate}T${estTime}:00`).toISOString()
        : undefined;

      const createRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: selectedCustomer.id,
          items: enrichedItems.map((i) => ({
            serviceId: i.serviceId,
            qty: i.qty,
          })),
          estimatedDone: estimatedDoneIso,
          notes: orderNotes.trim() || null,
        }),
      });
      const createBody = await createRes.json().catch(() => null);
      if (!createRes.ok) {
        throw new Error(
          createBody?.error?.message || "Gagal menyimpan pesanan cucian.",
        );
      }

      const created = createBody.data;
      let finalPaymentStatus = created.paymentStatus as string;

      if (initialPayment === "lunas" && created.invoice?.id) {
        const payRes = await fetch(
          `/api/invoices/${created.invoice.id}/payments`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ method: paymentMethod }),
          },
        );
        if (payRes.ok) {
          finalPaymentStatus = "lunas";
        }
      }

      setCreatedOrder({
        id: created.id,
        orderCode: created.orderCode,
        invoiceNumber: created.invoice.invoiceNumber,
        customerName: created.customer.name,
        totalAmount: created.totalAmount,
        estimatedDone: created.estimatedDone,
        paymentStatus: finalPaymentStatus,
      });
      router.refresh();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Gagal menyimpan pesanan.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleStartNextOrder() {
    setCreatedOrder(null);
    if (activeServices.length > 0) {
      const first = activeServices[0];
      setItems([
        {
          rowId: `row-${first.id}`,
          serviceId: first.id,
          qty: first.unit === "kg" ? 2 : 1,
        },
      ]);
      setEstDate(computeDateString(first.estimatedDays));
    } else {
      setItems([]);
    }
    setOrderNotes("");
    setInitialPayment("belum_lunas");
  }

  function handleCopyCustomerInfo() {
    if (!createdOrder) return;
    const msg = `Halo ${createdOrder.customerName}, cucian Anda tercatat di Ruang Cuci dengan kode ${createdOrder.orderCode} (Invoice ${createdOrder.invoiceNumber}, Total ${formatRupiah(createdOrder.totalAmount)}, estimasi selesai ${formatDateTime(createdOrder.estimatedDone)}). Cek status di /lacak.`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    setCopiedMsg(true);
  }

  return (
    <div>
      <div className="mb-6">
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
          Catat Cucian Baru
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Pilih pelanggan, masukkan layanan beserta berat/jumlah, lalu simpan
          untuk menerbitkan kode pesanan dan invoice otomatis.
        </p>
      </div>

      <form
        onSubmit={handleSaveOrder}
        noValidate
        className="grid items-start gap-6 lg:grid-cols-[1.35fr_0.85fr]"
      >
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-6">
          {submitError ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border px-4 py-3 text-sm"
              style={{
                backgroundColor: "var(--color-danger-soft)",
                borderColor: "var(--color-danger)",
                color: "var(--color-danger-text)",
              }}
            >
              <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
              <span>{submitError}</span>
            </div>
          ) : null}

          {/* STEP 1: CUSTOMER */}
          <section
            aria-labelledby="step-customer-heading"
            className="flex flex-col gap-5 rounded-2xl border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  className="rounded-full px-2.5 py-1 font-mono text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--color-primary-soft)",
                    color: "var(--color-primary-text)",
                  }}
                >
                  01
                </span>
                <h2
                  id="step-customer-heading"
                  className="text-xl font-semibold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Data Pelanggan
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Mode pilih pelanggan"
                className="inline-flex gap-1 rounded-lg border p-1"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border)",
                }}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={customerMode === "existing"}
                  onClick={() => setCustomerMode("existing")}
                  className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
                  style={
                    customerMode === "existing"
                      ? {
                          backgroundColor: "var(--color-surface-elevated)",
                          color: "var(--color-primary-text)",
                        }
                      : { color: "var(--color-text-secondary)" }
                  }
                >
                  Pelanggan Lama ({customers.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={customerMode === "new"}
                  onClick={() => setCustomerMode("new")}
                  className="rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
                  style={
                    customerMode === "new"
                      ? {
                          backgroundColor: "var(--color-surface-elevated)",
                          color: "var(--color-primary-text)",
                        }
                      : { color: "var(--color-text-secondary)" }
                  }
                >
                  + Pelanggan Baru
                </button>
              </div>
            </div>

            {customerMode === "existing" ? (
              customers.length === 0 ? (
                <div
                  className="rounded-xl border border-dashed p-6 text-center text-sm"
                  style={{
                    backgroundColor: "var(--color-surface)",
                    borderColor: "var(--color-border-strong)",
                    color: "var(--color-text-secondary)",
                  }}
                >
                  Belum ada data pelanggan. Klik tab{" "}
                  <strong>+ Pelanggan Baru</strong> untuk menambahkan pelanggan
                  pertama.
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div>
                    <label htmlFor={custSearchId} className="sr-only">
                      Cari pelanggan lama
                    </label>
                    <input
                      id={custSearchId}
                      type="search"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Cari nama atau nomor HP pelanggan…"
                      className="w-full rounded-lg border px-3.5 py-2 text-sm outline-none focus:border-primary"
                      style={{
                        backgroundColor: "var(--color-bg)",
                        borderColor: "var(--color-border-strong)",
                      }}
                    />
                  </div>

                  <div className="grid max-h-64 gap-3 overflow-y-auto sm:grid-cols-2">
                    {filteredCustomers.map((cust) => {
                      const isSelected = cust.id === selectedCustomerId;
                      return (
                        <button
                          key={cust.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectCustomer(cust)}
                          className="flex flex-col gap-1 rounded-xl border px-4 py-3 text-left transition-colors hover:border-primary"
                          style={{
                            borderColor: isSelected
                              ? "var(--color-primary)"
                              : "var(--color-border)",
                            backgroundColor: isSelected
                              ? "var(--color-primary-soft)"
                              : "var(--color-bg)",
                          }}
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold">
                              {cust.name}
                            </span>
                            {isSelected ? (
                              <CheckCircle2
                                className="size-4 shrink-0"
                                style={{ color: "var(--color-primary-text)" }}
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>
                          <span
                            className="font-mono text-xs tabular-nums"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {cust.phone}
                          </span>
                          {cust.notes ? (
                            <span
                              className="truncate text-xs"
                              style={{ color: "var(--color-accent-text)" }}
                            >
                              Catatan: {cust.notes}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )
            ) : (
              <div className="flex flex-col gap-4">
                {customerError ? (
                  <div
                    role="alert"
                    className="rounded-lg border px-3 py-2 text-xs"
                    style={{
                      backgroundColor: "var(--color-danger-soft)",
                      borderColor: "var(--color-danger)",
                      color: "var(--color-danger-text)",
                    }}
                  >
                    {customerError}
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={newNameId} className="text-xs font-semibold">
                      Nama Lengkap *
                    </label>
                    <input
                      id={newNameId}
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Contoh: Sari Wulandari"
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                      style={{
                        backgroundColor: "var(--color-bg)",
                        borderColor: "var(--color-border-strong)",
                      }}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={newPhoneId}
                      className="text-xs font-semibold"
                    >
                      Nomor HP (Verifikasi Lacak) *
                    </label>
                    <input
                      id={newPhoneId}
                      type="tel"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                      className="w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none focus:border-primary"
                      style={{
                        backgroundColor: "var(--color-bg)",
                        borderColor: "var(--color-border-strong)",
                      }}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <label htmlFor={newAddrId} className="text-xs font-semibold">
                      Alamat (Opsional)
                    </label>
                    <input
                      id={newAddrId}
                      type="text"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="Jalan / nomor rumah / kost"
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                      style={{
                        backgroundColor: "var(--color-bg)",
                        borderColor: "var(--color-border-strong)",
                      }}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label htmlFor={newNoteId} className="text-xs font-semibold">
                      Preferensi Cucian (Opsional)
                    </label>
                    <input
                      id={newNoteId}
                      type="text"
                      value={newPrefNote}
                      onChange={(e) => setNewPrefNote(e.target.value)}
                      placeholder="Mis. Jangan pakai pewangi"
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                      style={{
                        backgroundColor: "var(--color-bg)",
                        borderColor: "var(--color-border-strong)",
                      }}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingCustomer}
                    onClick={handleSaveNewCustomer}
                    className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60"
                    style={{
                      backgroundColor: "var(--color-primary)",
                      borderColor: "var(--color-primary)",
                      color: "var(--color-text-inverse)",
                    }}
                  >
                    {savingCustomer ? (
                      <LoaderCircle
                        className="size-4 animate-spin motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                    ) : (
                      <UserPlus className="size-4" aria-hidden="true" />
                    )}
                    <span>Simpan &amp; Pilih Pelanggan</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* STEP 2: SERVICES & WEIGHT */}
          <section
            aria-labelledby="step-service-heading"
            className="flex flex-col gap-5 rounded-2xl border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="flex items-center gap-3">
              <span
                className="rounded-full px-2.5 py-1 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-primary-soft)",
                  color: "var(--color-primary-text)",
                }}
              >
                02
              </span>
              <h2
                id="step-service-heading"
                className="text-xl font-semibold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Pilih Layanan &amp; Timbangan
              </h2>
            </div>

            {activeServices.length === 0 ? (
              <div
                className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-6 text-center text-sm"
                style={{
                  backgroundColor: "var(--color-surface)",
                  borderColor: "var(--color-border-strong)",
                  color: "var(--color-text-secondary)",
                }}
              >
                <span>
                  Belum ada layanan aktif yang tersimpan di katalog outlet.
                </span>
                <Link
                  href="/layanan"
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Tambah Layanan &amp; Tarif</span>
                </Link>
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  <span
                    className="text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Klik layanan untuk menambah baris pesanan:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeServices.map((svc) => (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => handleAddServiceItem(svc)}
                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors hover:border-primary"
                        style={{
                          backgroundColor: "var(--color-bg)",
                          borderColor: "var(--color-border-strong)",
                        }}
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                        <span>{svc.name}</span>
                        <span
                          className="font-mono tabular-nums"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {formatRupiah(svc.price)}/{svc.unit}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {enrichedItems.length === 0 ? (
                  <div
                    className="rounded-xl border border-dashed p-6 text-center text-sm"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      borderColor: "var(--color-border-strong)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    Belum ada layanan dipilih. Klik salah satu layanan di atas
                    untuk mulai menghitung.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {enrichedItems.map((item) => (
                      <div
                        key={item.rowId}
                        className="grid items-center gap-3 rounded-xl border px-4 py-3 sm:grid-cols-[1fr_auto_auto_auto]"
                        style={{
                          backgroundColor: "var(--color-bg)",
                          borderColor: "var(--color-border)",
                        }}
                      >
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold">
                            {item.service.name}
                          </div>
                          <div
                            className="font-mono text-xs tabular-nums"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {formatRupiah(item.service.price)} /{" "}
                            {item.service.unit} • Estimasi{" "}
                            {item.service.estimatedDays} hari
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Kurangi ${item.service.name}`}
                            disabled={item.qty <= item.step}
                            onClick={() =>
                              handleStepQty(item.rowId, -item.step, item.step)
                            }
                            className="inline-flex size-8 items-center justify-center rounded-md border disabled:opacity-40"
                            style={{
                              backgroundColor: "var(--color-surface-elevated)",
                              borderColor: "var(--color-border-strong)",
                            }}
                          >
                            <Minus className="size-3.5" aria-hidden="true" />
                          </button>
                          <input
                            type="number"
                            step={item.step}
                            min={item.step}
                            aria-label={`Jumlah ${item.service.unit} untuk ${item.service.name}`}
                            value={item.qty}
                            onChange={(e) =>
                              handleQtyChange(
                                item.rowId,
                                e.target.value,
                                item.step,
                              )
                            }
                            className="w-16 rounded-md border px-2 py-1 text-center font-mono text-sm tabular-nums outline-none focus:border-primary"
                            style={{
                              backgroundColor: "var(--color-surface-elevated)",
                              borderColor: "var(--color-border-strong)",
                            }}
                          />
                          <button
                            type="button"
                            aria-label={`Tambah ${item.service.name}`}
                            onClick={() =>
                              handleStepQty(item.rowId, item.step, item.step)
                            }
                            className="inline-flex size-8 items-center justify-center rounded-md border"
                            style={{
                              backgroundColor: "var(--color-surface-elevated)",
                              borderColor: "var(--color-border-strong)",
                            }}
                          >
                            <Plus className="size-3.5" aria-hidden="true" />
                          </button>
                          <span
                            className="min-w-6 text-xs"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {item.service.unit}
                          </span>
                        </div>

                        <span className="min-w-24 text-right font-mono text-sm font-semibold tabular-nums">
                          {formatRupiah(item.subtotal)}
                        </span>

                        <button
                          type="button"
                          aria-label={`Hapus ${item.service.name}`}
                          onClick={() => handleRemoveItem(item.rowId)}
                          className="inline-flex size-8 items-center justify-center rounded-md border transition-colors hover:border-destructive hover:text-destructive"
                          style={{
                            borderColor: "var(--color-border)",
                            color: "var(--color-text-muted)",
                          }}
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>

          {/* STEP 3: SCHEDULE, NOTES & INITIAL PAYMENT */}
          <section
            aria-labelledby="step-schedule-heading"
            className="flex flex-col gap-5 rounded-2xl border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="flex items-center gap-3">
              <span
                className="rounded-full px-2.5 py-1 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-primary-soft)",
                  color: "var(--color-primary-text)",
                }}
              >
                03
              </span>
              <h2
                id="step-schedule-heading"
                className="text-xl font-semibold"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Estimasi Selesai &amp; Pembayaran
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1">
                <label htmlFor={estDateId} className="text-xs font-semibold">
                  Tanggal Estimasi Selesai (Rekomendasi {maxEstDays} hari)
                </label>
                <input
                  id={estDateId}
                  type="date"
                  value={estDate}
                  onChange={(e) => setEstDate(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-primary"
                  style={{
                    backgroundColor: "var(--color-bg)",
                    borderColor: "var(--color-border-strong)",
                  }}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor={estTimeId} className="text-xs font-semibold">
                  Jam Siap Diambil
                </label>
                <select
                  id={estTimeId}
                  value={estTime}
                  onChange={(e) => setEstTime(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-primary"
                  style={{
                    backgroundColor: "var(--color-bg)",
                    borderColor: "var(--color-border-strong)",
                  }}
                >
                  <option value="10:00">10:00 WIB</option>
                  <option value="14:00">14:00 WIB</option>
                  <option value="17:00">17:00 WIB</option>
                  <option value="19:30">19:30 WIB</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor={orderNotesId} className="text-xs font-semibold">
                Catatan Cucian (Opsional)
              </label>
              <textarea
                id={orderNotesId}
                rows={2}
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Mis. Jangan pakai pewangi, pisahkan pakaian warna putih…"
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderColor: "var(--color-border-strong)",
                }}
              />
              <div className="flex flex-wrap gap-2">
                {NOTE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAppendNote(preset)}
                    className="rounded-full border px-3 py-1 text-xs font-medium transition-colors hover:border-primary"
                    style={{
                      backgroundColor: "var(--color-bg)",
                      borderColor: "var(--color-border)",
                      color: "var(--color-text-secondary)",
                    }}
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>

            <div
              className="flex flex-col gap-3 border-t pt-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              <span className="text-xs font-semibold">
                Status Pembayaran Saat Titip
              </span>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  aria-pressed={initialPayment === "belum_lunas"}
                  onClick={() => setInitialPayment("belum_lunas")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold"
                  style={
                    initialPayment === "belum_lunas"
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
                  <Clock3 className="size-4" aria-hidden="true" />
                  <span>Bayar Nanti (Belum Lunas)</span>
                </button>
                <button
                  type="button"
                  aria-pressed={initialPayment === "lunas"}
                  onClick={() => setInitialPayment("lunas")}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold"
                  style={
                    initialPayment === "lunas"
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
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  <span>Langsung Lunas di Tempat</span>
                </button>
              </div>

              {initialPayment === "lunas" ? (
                <div className="flex gap-3">
                  <button
                    type="button"
                    aria-pressed={paymentMethod === "tunai"}
                    onClick={() => setPaymentMethod("tunai")}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"
                    style={
                      paymentMethod === "tunai"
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
                    aria-pressed={paymentMethod === "transfer"}
                    onClick={() => setPaymentMethod("transfer")}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"
                    style={
                      paymentMethod === "transfer"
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
              ) : null}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: LIVE SUMMARY */}
        <aside
          aria-label="Ringkasan pesanan dan preview invoice"
          className="lg:sticky lg:top-6"
        >
          <div
            className="flex flex-col gap-5 rounded-2xl border p-6 shadow-xs"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-primary)",
            }}
          >
            <div
              className="flex items-start justify-between gap-3 border-b border-dashed pb-4"
              style={{ borderColor: "var(--color-border-strong)" }}
            >
              <div>
                <div
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-primary-text)" }}
                >
                  Ringkasan Nota Otomatis
                </div>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Kode LDY-… &amp; INV-… dibuat otomatis saat disimpan.
                </p>
              </div>
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-surface-subtle)",
                  color: "var(--color-text)",
                }}
              >
                Diterima
              </span>
            </div>

            {/* CUSTOMER */}
            <div className="flex flex-col gap-0.5">
              <span
                className="text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Pelanggan
              </span>
              {selectedCustomer ? (
                <>
                  <span className="text-sm font-semibold">
                    {selectedCustomer.name}
                  </span>
                  <span
                    className="font-mono text-xs tabular-nums"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {selectedCustomer.phone}
                  </span>
                </>
              ) : (
                <span
                  className="text-sm"
                  style={{ color: "var(--color-danger-text)" }}
                >
                  Belum memilih pelanggan
                </span>
              )}
            </div>

            {/* LINE ITEMS */}
            <div
              className="flex flex-col gap-2.5 border-y py-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              {enrichedItems.length === 0 ? (
                <span
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Belum ada item layanan dipilih.
                </span>
              ) : (
                enrichedItems.map((item) => (
                  <div
                    key={item.rowId}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="font-medium">{item.service.name}</div>
                      <div
                        className="font-mono text-xs tabular-nums"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {formatQty(item.qty, item.service.unit)} ×{" "}
                        {formatRupiah(item.service.price)}
                      </div>
                    </div>
                    <span className="font-mono font-semibold tabular-nums">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* TOTAL */}
            <div className="flex flex-col gap-2.5">
              <div className="flex items-baseline justify-between gap-3">
                <span
                  className="text-sm font-semibold"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  Total Tagihan
                </span>
                <span
                  className="text-2xl font-semibold tabular-nums"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {formatRupiah(grandTotal)}
                </span>
              </div>

              <div
                className="flex items-center justify-between text-xs"
                style={{ color: "var(--color-text-secondary)" }}
              >
                <span>Pembayaran awal</span>
                <span
                  className="rounded-full px-2.5 py-0.5 font-semibold"
                  style={{
                    backgroundColor:
                      initialPayment === "lunas"
                        ? "var(--color-success-soft)"
                        : "var(--color-accent-soft)",
                    color:
                      initialPayment === "lunas"
                        ? "var(--color-success-text)"
                        : "var(--color-accent-text)",
                  }}
                >
                  {initialPayment === "lunas"
                    ? `Lunas • ${paymentMethod === "tunai" ? "Tunai" : "Transfer"}`
                    : "Belum Lunas"}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={
                submitting || !selectedCustomer || enrichedItems.length === 0
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold shadow-xs transition-colors disabled:opacity-50"
              style={{
                backgroundColor: "var(--color-primary)",
                borderColor: "var(--color-primary)",
                color: "var(--color-text-inverse)",
              }}
            >
              {submitting ? (
                <>
                  <LoaderCircle
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Menyimpan…</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  <span>Simpan &amp; Terbitkan Invoice</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </form>

      {/* ORDER CREATED DIALOG */}
      <dialog
        ref={dialogRef}
        aria-labelledby="order-created-title"
        onClose={() => setCreatedOrder(null)}
        onCancel={(e) => {
          e.preventDefault();
          setCreatedOrder(null);
        }}
        className="m-auto w-[min(500px,calc(100vw-2rem))] rounded-2xl border p-0 shadow-2xl backdrop:bg-slate-900/50 dark:backdrop:bg-black/70 backdrop:backdrop-blur-xs"
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderColor: "var(--color-border)",
          color: "var(--color-text)",
        }}
      >
        {createdOrder ? (
          <div className="flex flex-col gap-5 p-6">
            <div className="flex items-center gap-3">
              <div
                className="flex size-10 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: "var(--color-success-soft)",
                  color: "var(--color-success-text)",
                }}
              >
                <Check className="size-5" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="order-created-title"
                  className="text-xl font-semibold"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  Cucian berhasil dicatat
                </h2>
                <p
                  className="text-xs"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  Pesanan tersimpan di database dengan status Diterima.
                </p>
              </div>
            </div>

            <div
              className="flex flex-col gap-2 rounded-xl border p-4 text-sm"
              style={{
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-border)",
              }}
            >
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-muted)" }}>
                  Kode Pesanan
                </span>
                <strong
                  className="font-mono tabular-nums"
                  style={{ color: "var(--color-primary-text)" }}
                >
                  {createdOrder.orderCode}
                </strong>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-muted)" }}>
                  Nomor Invoice
                </span>
                <span className="font-mono tabular-nums">
                  {createdOrder.invoiceNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-muted)" }}>
                  Pelanggan
                </span>
                <span className="font-semibold">
                  {createdOrder.customerName}
                </span>
              </div>
              <div
                className="flex justify-between border-t pt-2"
                style={{ borderColor: "var(--color-border)" }}
              >
                <span style={{ color: "var(--color-text-muted)" }}>
                  Total Tagihan
                </span>
                <strong className="font-mono tabular-nums">
                  {formatRupiah(createdOrder.totalAmount)}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCustomerInfo}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-secondary"
              style={{ borderColor: "var(--color-border-strong)" }}
            >
              {copiedMsg ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              <span>
                {copiedMsg
                  ? "Pesan Pelanggan Tersalin"
                  : "Salin Info Kode Pesanan untuk Pelanggan"}
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleStartNextOrder}
                className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-secondary"
                style={{ borderColor: "var(--color-border-strong)" }}
              >
                Catat Cucian Lain
              </button>
              <div className="flex gap-2">
                <Link
                  href="/dashboard"
                  className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-secondary"
                  style={{ borderColor: "var(--color-border-strong)" }}
                >
                  Dashboard
                </Link>
                <Link
                  href={`/pesanan/${createdOrder.id}`}
                  className="rounded-lg border px-4 py-2 text-sm font-semibold"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    borderColor: "var(--color-primary)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  Lihat Invoice
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
