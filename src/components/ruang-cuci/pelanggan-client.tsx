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
import {
  AlertCircle,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  formatDateOnly,
  formatRupiah,
  getStatusMeta,
} from "@/components/ruang-cuci/formatters";

export interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  notes: string | null;
  createdAt: string;
}

interface CustomerRecentOrder {
  id: string;
  orderCode: string;
  status: string;
  totalAmount: number;
  intakeDate: string;
  items: Array<{ serviceName: string; qty: number; unit: string }>;
}

export function PelangganClient({
  initialCustomers,
}: {
  initialCustomers: CustomerRow[];
}) {
  const [customers, setCustomers] = useState<CustomerRow[]>(initialCustomers);
  const [selectedId, setSelectedId] = useState(initialCustomers[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"semua" | "catatan">("semua");
  const [toast, setToast] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Selected customer orders
  const [ordersState, setOrdersState] = useState<{
    customerId: string;
    orders: CustomerRecentOrder[];
    loaded: boolean;
  }>({ customerId: "", orders: [], loaded: false });

  // Add/Edit modal
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchId = useId();
  const fNameId = useId();
  const fPhoneId = useId();
  const fAddrId = useId();
  const fNotesId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (filterMode === "catatan" && !c.notes?.trim()) return false;
      if (q) {
        const hay =
          `${c.name} ${c.phone} ${c.address ?? ""} ${c.notes ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [customers, search, filterMode]);

  const selectedCustomer = useMemo(
    () =>
      customers.find((c) => c.id === selectedId) ??
      filteredCustomers[0] ??
      null,
    [customers, selectedId, filteredCustomers],
  );

  const selectedCustomerId = selectedCustomer?.id ?? null;

  useEffect(() => {
    if (!selectedCustomerId) return;
    let cancelled = false;
    fetch(
      `/api/orders?scope=all&customerId=${encodeURIComponent(selectedCustomerId)}&limit=10`,
      { cache: "no-store" },
    )
      .then((res) => (res.ok ? res.json() : { data: [] }))
      .then((json) => {
        if (!cancelled) {
          setOrdersState({
            customerId: selectedCustomerId,
            orders: (json.data as CustomerRecentOrder[]) ?? [],
            loaded: true,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setOrdersState({
            customerId: selectedCustomerId,
            orders: [],
            loaded: true,
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCustomerId]);

  const recentOrders =
    selectedCustomerId && ordersState.customerId === selectedCustomerId
      ? ordersState.orders
      : [];
  const loadingOrders =
    Boolean(selectedCustomerId) &&
    ordersState.customerId !== selectedCustomerId;

  const stats = useMemo(
    () => ({
      total: customers.length,
      withNotes: customers.filter((c) => Boolean(c.notes?.trim())).length,
      withAddress: customers.filter((c) => Boolean(c.address?.trim())).length,
    }),
    [customers],
  );

  function openAddDialog() {
    setEditingId(null);
    setFormName("");
    setFormPhone("");
    setFormAddress("");
    setFormNotes("");
    setFormError("");
    setDialogOpen(true);
  }

  function openEditDialog(cust: CustomerRow) {
    setEditingId(cust.id);
    setFormName(cust.name);
    setFormPhone(cust.phone);
    setFormAddress(cust.address ?? "");
    setFormNotes(cust.notes ?? "");
    setFormError("");
    setDialogOpen(true);
  }

  async function handleSaveCustomer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    if (!formName.trim() || formPhone.replace(/\D/g, "").length < 8) {
      setFormError("Nama pelanggan dan nomor HP (minimal 8 digit) wajib diisi.");
      return;
    }

    setSaving(true);
    setFormError("");
    setErrorMsg("");
    try {
      const payload = {
        name: formName.trim(),
        phone: formPhone.trim(),
        address: formAddress.trim() || null,
        notes: formNotes.trim() || null,
      };
      const url = editingId ? `/api/customers/${editingId}` : "/api/customers";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          body?.error?.message || "Gagal menyimpan data pelanggan.",
        );
      }

      const saved = body.data as CustomerRow;
      if (editingId) {
        setCustomers((prev) =>
          prev.map((c) => (c.id === editingId ? saved : c)),
        );
        setToast(`Data pelanggan ${saved.name} berhasil diperbarui.`);
      } else {
        setCustomers((prev) => [saved, ...prev]);
        setSelectedId(saved.id);
        setToast(`Pelanggan baru ${saved.name} berhasil ditambahkan.`);
      }
      setDialogOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan data pelanggan.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCustomer(cust: CustomerRow) {
    if (deletingId) return;
    setDeletingId(cust.id);
    setErrorMsg("");
    setToast("");
    try {
      const res = await fetch(`/api/customers/${cust.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        if (body?.error?.code === "CUSTOMER_IN_USE") {
          throw new Error(
            `Pelanggan ${cust.name} tidak dapat dihapus karena sudah memiliki riwayat pesanan.`,
          );
        }
        throw new Error(body?.error?.message || "Gagal menghapus pelanggan.");
      }

      setCustomers((prev) => prev.filter((c) => c.id !== cust.id));
      if (selectedId === cust.id) {
        setSelectedId("");
      }
      setToast(`Pelanggan ${cust.name} dihapus dari direktori.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menghapus pelanggan.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            className="text-3xl font-semibold leading-tight tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Data Pelanggan
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Daftar pelanggan outlet beserta nomor HP verifikasi lacak dan
            preferensi khusus cucian.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddDialog}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold shadow-xs"
          style={{
            backgroundColor: "var(--color-primary)",
            borderColor: "var(--color-primary)",
            color: "var(--color-text-inverse)",
          }}
        >
          <UserPlus className="size-4" aria-hidden="true" />
          <span>Tambah Pelanggan</span>
        </button>
      </div>

      {/* STATS */}
      <section
        aria-label="Ringkasan pelanggan"
        className="mb-6 grid gap-4 sm:grid-cols-3"
      >
        <div
          className="rounded-xl border px-5 py-4"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Total Pelanggan
          </div>
          <div
            className="mt-1 text-2xl font-semibold tabular-nums"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {stats.total} orang
          </div>
        </div>
        <div
          className="rounded-xl border px-5 py-4"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Punya Catatan Khusus
          </div>
          <div
            className="mt-1 text-2xl font-semibold tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-accent-text)",
            }}
          >
            {stats.withNotes} pelanggan
          </div>
        </div>
        <div
          className="rounded-xl border px-5 py-4"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="text-xs font-semibold"
            style={{ color: "var(--color-text-muted)" }}
          >
            Alamat Lengkap Tercatat
          </div>
          <div
            className="mt-1 text-2xl font-semibold tabular-nums"
            style={{
              fontFamily: "var(--font-display)",
              color: "var(--color-primary-text)",
            }}
          >
            {stats.withAddress} pelanggan
          </div>
        </div>
      </section>

      {toast ? (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--color-success-soft)",
            borderColor: "var(--color-success)",
            color: "var(--color-success-text)",
          }}
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast("")}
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

      <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_0.9fr]">
        {/* DIRECTORY LIST */}
        <section
          className="overflow-hidden rounded-2xl border"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div
            className="flex flex-col gap-3 border-b px-5 py-4"
            style={{ borderColor: "var(--color-border)" }}
          >
            <div className="relative">
              <label htmlFor={searchId} className="sr-only">
                Cari pelanggan
              </label>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                style={{ color: "var(--color-text-muted)" }}
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, nomor HP, atau catatan…"
                className="w-full rounded-lg border py-2 pr-3 pl-9 text-sm outline-none focus:border-primary"
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderColor: "var(--color-border-strong)",
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "semua", label: `Semua (${stats.total})` },
                  { id: "catatan", label: `Ada Catatan (${stats.withNotes})` },
                ] as const
              ).map((pill) => {
                const active = filterMode === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilterMode(pill.id)}
                    className="rounded-full border px-3 py-1 text-xs transition-colors"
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
          </div>

          {filteredCustomers.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <Users
                className="size-7"
                style={{ color: "var(--color-text-muted)" }}
                aria-hidden="true"
              />
              <span
                className="text-sm"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {customers.length === 0
                  ? "Belum ada pelanggan terdaftar."
                  : "Tidak ada pelanggan yang cocok dengan pencarian Anda."}
              </span>
              {customers.length === 0 ? (
                <button
                  type="button"
                  onClick={openAddDialog}
                  className="rounded-lg px-4 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--color-primary)",
                    color: "var(--color-text-inverse)",
                  }}
                >
                  Tambah Pelanggan Pertama
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilterMode("semua");
                  }}
                  className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
                  style={{ borderColor: "var(--color-border-strong)" }}
                >
                  Reset Pencarian
                </button>
              )}
            </div>
          ) : (
            <div
              className="divide-y"
              style={{ borderColor: "var(--color-border)" }}
            >
              {filteredCustomers.map((cust) => {
                const isSelected = selectedCustomer?.id === cust.id;
                return (
                  <button
                    key={cust.id}
                    type="button"
                    aria-current={isSelected ? "true" : undefined}
                    onClick={() => setSelectedId(cust.id)}
                    className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-secondary/60"
                    style={
                      isSelected
                        ? { backgroundColor: "var(--color-primary-soft)" }
                        : undefined
                    }
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <strong className="truncate text-sm">{cust.name}</strong>
                      <span
                        className="font-mono text-xs tabular-nums"
                        style={{ color: "var(--color-text-secondary)" }}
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
                    </div>
                    <span
                      className="shrink-0 text-xs tabular-nums"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {formatDateOnly(cust.createdAt)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* SELECTED CUSTOMER DETAIL */}
        <aside aria-label="Detail pelanggan terpilih" className="lg:sticky lg:top-6">
          {selectedCustomer ? (
            <div
              className="flex flex-col gap-5 rounded-2xl border p-6"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border)",
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2
                    className="truncate text-2xl font-semibold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {selectedCustomer.name}
                  </h2>
                  <div
                    className="mt-1 font-mono text-sm tabular-nums"
                    style={{ color: "var(--color-primary-text)" }}
                  >
                    {selectedCustomer.phone}
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditDialog(selectedCustomer)}
                    className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:bg-secondary"
                    style={{ borderColor: "var(--color-border-strong)" }}
                  >
                    <Pencil className="size-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingId === selectedCustomer.id}
                    onClick={() => handleDeleteCustomer(selectedCustomer)}
                    aria-label={`Hapus pelanggan ${selectedCustomer.name}`}
                    className="inline-flex items-center justify-center rounded-lg border p-1.5 transition-colors hover:border-destructive hover:text-destructive disabled:opacity-50"
                    style={{
                      borderColor: "var(--color-border-strong)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                className="flex flex-col gap-3 border-y py-4 text-sm"
                style={{ borderColor: "var(--color-border)" }}
              >
                <div>
                  <div
                    className="text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Alamat
                  </div>
                  <div className="mt-0.5">
                    {selectedCustomer.address || "Belum dicatat"}
                  </div>
                </div>
                <div>
                  <div
                    className="text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Catatan Preferensi Cucian
                  </div>
                  <div
                    className="mt-0.5"
                    style={{
                      color: selectedCustomer.notes
                        ? "var(--color-accent-text)"
                        : "var(--color-text-muted)",
                    }}
                  >
                    {selectedCustomer.notes || "Tidak ada catatan khusus"}
                  </div>
                </div>
                <div
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Terdaftar sejak {formatDateOnly(selectedCustomer.createdAt)}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <div
                  className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  <span>Riwayat Pesanan Terakhir</span>
                  {loadingOrders ? (
                    <LoaderCircle
                      className="size-3.5 animate-spin motion-reduce:animate-none"
                      aria-hidden="true"
                    />
                  ) : null}
                </div>

                {recentOrders.length === 0 ? (
                  <p
                    className="text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {loadingOrders
                      ? "Memuat riwayat pesanan…"
                      : "Pelanggan ini belum memiliki pesanan tercatat."}
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {recentOrders.map((ord) => (
                      <Link
                        key={ord.id}
                        href={`/pesanan/${ord.id}`}
                        className="flex justify-between gap-3 rounded-lg border p-3 transition-colors hover:border-primary"
                        style={{
                          backgroundColor: "var(--color-bg)",
                          borderColor: "var(--color-border)",
                        }}
                      >
                        <div className="min-w-0">
                          <div
                            className="font-mono text-xs font-semibold tabular-nums"
                            style={{ color: "var(--color-primary-text)" }}
                          >
                            {ord.orderCode}
                          </div>
                          <div
                            className="mt-0.5 truncate text-xs"
                            style={{ color: "var(--color-text-secondary)" }}
                          >
                            {ord.items[0]?.serviceName ?? "Pesanan laundry"}
                            {ord.items.length > 1
                              ? ` +${ord.items.length - 1}`
                              : ""}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="font-mono text-xs font-semibold tabular-nums">
                            {formatRupiah(ord.totalAmount)}
                          </div>
                          <div
                            className="mt-0.5 text-xs"
                            style={{ color: "var(--color-text-muted)" }}
                          >
                            {getStatusMeta(ord.status).shortLabel}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href={`/cucian-baru?customerId=${selectedCustomer.id}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold"
                style={{
                  backgroundColor: "var(--color-primary)",
                  borderColor: "var(--color-primary)",
                  color: "var(--color-text-inverse)",
                }}
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>
                  Catat Cucian untuk {selectedCustomer.name.split(" ")[0]}
                </span>
              </Link>
            </div>
          ) : null}
        </aside>
      </div>

      {/* ADD / EDIT DIALOG */}
      <dialog
        ref={dialogRef}
        aria-labelledby="customer-dialog-title"
        onClose={() => setDialogOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          setDialogOpen(false);
        }}
        className="m-auto w-[min(480px,calc(100vw-2rem))] rounded-2xl border p-0 shadow-2xl backdrop:bg-slate-900/50 dark:backdrop:bg-black/70 backdrop:backdrop-blur-xs"
        style={{
          backgroundColor: "var(--color-surface-elevated)",
          borderColor: "var(--color-border)",
          color: "var(--color-text)",
        }}
      >
        <form onSubmit={handleSaveCustomer} className="flex flex-col gap-4 p-6">
          <h2
            id="customer-dialog-title"
            className="text-xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {editingId ? "Edit Data Pelanggan" : "Tambah Pelanggan Baru"}
          </h2>

          {formError ? (
            <div
              role="alert"
              className="rounded-lg border px-3 py-2 text-xs"
              style={{
                backgroundColor: "var(--color-danger-soft)",
                borderColor: "var(--color-danger)",
                color: "var(--color-danger-text)",
              }}
            >
              {formError}
            </div>
          ) : null}

          <div className="flex flex-col gap-1">
            <label htmlFor={fNameId} className="text-xs font-semibold">
              Nama Pelanggan *
            </label>
            <input
              id={fNameId}
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Contoh: Dewi Anggraini"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={fPhoneId} className="text-xs font-semibold">
              Nomor HP *
            </label>
            <input
              id={fPhoneId}
              type="tel"
              required
              value={formPhone}
              onChange={(e) => setFormPhone(e.target.value)}
              placeholder="0812-xxxx-xxxx"
              className="w-full rounded-lg border px-3 py-2 font-mono text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={fAddrId} className="text-xs font-semibold">
              Alamat (Opsional)
            </label>
            <input
              id={fAddrId}
              type="text"
              value={formAddress}
              onChange={(e) => setFormAddress(e.target.value)}
              placeholder="Jalan / kompleks / kamar kost"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={fNotesId} className="text-xs font-semibold">
              Catatan Preferensi Cucian (Opsional)
            </label>
            <textarea
              id={fNotesId}
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Mis. Jangan pakai pewangi, lipat baju kerja"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div
            className="flex justify-end gap-2 border-t pt-3"
            style={{ borderColor: "var(--color-border)" }}
          >
            <button
              type="button"
              onClick={() => setDialogOpen(false)}
              className="rounded-lg border px-4 py-2 text-sm font-semibold hover:bg-secondary"
              style={{ borderColor: "var(--color-border-strong)" }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold disabled:opacity-60"
              style={{
                backgroundColor: "var(--color-primary)",
                borderColor: "var(--color-primary)",
                color: "var(--color-text-inverse)",
              }}
            >
              {saving ? (
                <LoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : null}
              <span>Simpan Data</span>
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
