"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  LoaderCircle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { formatRupiah } from "@/components/ruang-cuci/formatters";

export interface ServiceRow {
  id: string;
  name: string;
  unit: "kg" | "pcs";
  price: number;
  estimatedDays: number;
  isActive: boolean;
}

type ServiceFilter = "semua" | "aktif" | "nonaktif" | "kg" | "pcs";

export function LayananClient({
  initialServices,
}: {
  initialServices: ServiceRow[];
}) {
  const [services, setServices] = useState<ServiceRow[]>(initialServices);
  const [filter, setFilter] = useState<ServiceFilter>("semua");
  const [toast, setToast] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  // Modal state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [unitInput, setUnitInput] = useState<"kg" | "pcs">("kg");
  const [priceInput, setPriceInput] = useState("8000");
  const [daysInput, setDaysInput] = useState("2");
  const [activeInput, setActiveInput] = useState(true);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameId = useId();
  const unitId = useId();
  const priceId = useId();
  const daysId = useId();
  const activeId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen]);

  const filteredServices = useMemo(() => {
    return services.filter((svc) => {
      if (filter === "aktif") return svc.isActive;
      if (filter === "nonaktif") return !svc.isActive;
      if (filter === "kg") return svc.unit === "kg";
      if (filter === "pcs") return svc.unit === "pcs";
      return true;
    });
  }, [services, filter]);

  function openAddDialog() {
    setEditingId(null);
    setNameInput("");
    setUnitInput("kg");
    setPriceInput("8000");
    setDaysInput("2");
    setActiveInput(true);
    setFormError("");
    setDialogOpen(true);
  }

  function openEditDialog(svc: ServiceRow) {
    setEditingId(svc.id);
    setNameInput(svc.name);
    setUnitInput(svc.unit);
    setPriceInput(String(svc.price));
    setDaysInput(String(svc.estimatedDays));
    setActiveInput(svc.isActive);
    setFormError("");
    setDialogOpen(true);
  }

  async function handleToggleActive(svc: ServiceRow) {
    if (busyId) return;
    setBusyId(svc.id);
    setErrorMsg("");
    setToast("");
    try {
      const res = await fetch(`/api/services/${svc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !svc.isActive }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error?.message || "Gagal memperbarui layanan.");
      }
      const updated = body.data as ServiceRow;
      setServices((prev) =>
        prev.map((item) => (item.id === svc.id ? updated : item)),
      );
      setToast(
        `Layanan "${updated.name}" ${updated.isActive ? "diaktifkan kembali" : "dinonaktifkan dari form pesanan baru"}.`,
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal memperbarui layanan.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteService(svc: ServiceRow) {
    if (busyId) return;
    setBusyId(svc.id);
    setErrorMsg("");
    setToast("");
    try {
      const res = await fetch(`/api/services/${svc.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        if (body?.error?.code === "SERVICE_IN_USE") {
          throw new Error(
            `Layanan "${svc.name}" sudah dipakai di riwayat pesanan. Nonaktifkan saja agar tidak muncul di pesanan baru.`,
          );
        }
        throw new Error(body?.error?.message || "Gagal menghapus layanan.");
      }
      setServices((prev) => prev.filter((item) => item.id !== svc.id));
      setToast(`Layanan "${svc.name}" dihapus dari katalog.`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menghapus layanan.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    const parsedPrice = parseInt(priceInput, 10);
    const parsedDays = parseInt(daysInput, 10);
    if (
      !nameInput.trim() ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0 ||
      !Number.isFinite(parsedDays) ||
      parsedDays < 1
    ) {
      setFormError(
        "Lengkapi nama layanan, harga (> 0), dan estimasi hari (>= 1).",
      );
      return;
    }

    setSaving(true);
    setFormError("");
    setErrorMsg("");
    try {
      const payload = {
        name: nameInput.trim(),
        unit: unitInput,
        price: parsedPrice,
        estimatedDays: parsedDays,
        isActive: activeInput,
      };
      const url = editingId ? `/api/services/${editingId}` : "/api/services";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(body?.error?.message || "Gagal menyimpan layanan.");
      }

      const saved = body.data as ServiceRow;
      if (editingId) {
        setServices((prev) =>
          prev.map((item) => (item.id === editingId ? saved : item)),
        );
        setToast(`Tarif layanan "${saved.name}" berhasil diperbarui.`);
      } else {
        setServices((prev) => [saved, ...prev]);
        setToast(`Layanan baru "${saved.name}" berhasil ditambahkan.`);
      }
      setDialogOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Gagal menyimpan layanan.",
      );
    } finally {
      setSaving(false);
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
            Katalog Layanan &amp; Tarif
          </h1>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            Tarif yang aktif otomatis dipakai untuk perhitungan total saat
            mencatat cucian baru; perubahan harga tidak mengubah nota lama.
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
          <Plus className="size-4" aria-hidden="true" />
          <span>Tambah Layanan</span>
        </button>
      </div>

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

      {/* FILTERS */}
      <div
        className="mb-5 flex flex-wrap gap-2"
        role="group"
        aria-label="Filter layanan"
      >
        {(
          [
            { id: "semua", label: `Semua (${services.length})` },
            {
              id: "aktif",
              label: `Aktif (${services.filter((s) => s.isActive).length})`,
            },
            {
              id: "nonaktif",
              label: `Nonaktif (${services.filter((s) => !s.isActive).length})`,
            },
            { id: "kg", label: "Kiloan (kg)" },
            { id: "pcs", label: "Satuan (pcs)" },
          ] as const
        ).map((pill) => {
          const active = filter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(pill.id)}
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
                    }
              }
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* GRID OR EMPTY */}
      {filteredServices.length === 0 ? (
        <section
          className="flex flex-col items-center gap-3 rounded-2xl border px-6 py-12 text-center"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <Sparkles
            className="size-8"
            style={{ color: "var(--color-text-muted)" }}
            aria-hidden="true"
          />
          <h2
            className="text-xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {services.length === 0
              ? "Belum ada layanan laundry"
              : "Tidak ada layanan pada filter ini"}
          </h2>
          <p
            className="max-w-md text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            {services.length === 0
              ? "Tambahkan layanan seperti Cuci Kering Setrika (per kg) atau Bed Cover (per pcs) untuk mulai mencatat pesanan."
              : "Ubah filter untuk melihat layanan lainnya."}
          </p>
          {services.length === 0 ? (
            <button
              type="button"
              onClick={openAddDialog}
              className="rounded-lg px-4 py-2 text-xs font-semibold"
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--color-text-inverse)",
              }}
            >
              Tambah Layanan Pertama
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setFilter("semua")}
              className="rounded-lg border px-4 py-2 text-xs font-semibold hover:bg-secondary"
              style={{ borderColor: "var(--color-border-strong)" }}
            >
              Tampilkan Semua
            </button>
          )}
        </section>
      ) : (
        <section
          aria-label="Daftar layanan"
          className="grid gap-4 md:grid-cols-2"
        >
          {filteredServices.map((svc) => {
            const isBusy = busyId === svc.id;
            return (
              <article
                key={svc.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border p-5 transition-colors hover:border-primary"
                style={{
                  backgroundColor: svc.isActive
                    ? "var(--color-surface-elevated)"
                    : "var(--color-surface)",
                  borderColor: "var(--color-border)",
                  opacity: svc.isActive ? 1 : 0.85,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2
                      className="text-xl font-semibold"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {svc.name}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span
                        className="rounded px-2 py-0.5 font-mono text-xs font-semibold"
                        style={{
                          backgroundColor: "var(--color-primary-soft)",
                          color: "var(--color-primary-text)",
                        }}
                      >
                        Satuan: {svc.unit}
                      </span>
                      <span
                        className="text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        Estimasi {svc.estimatedDays} hari
                      </span>
                    </div>
                  </div>

                  <span
                    className="rounded-full px-3 py-1 text-xs font-semibold"
                    style={
                      svc.isActive
                        ? {
                            backgroundColor: "var(--color-success-soft)",
                            color: "var(--color-success-text)",
                          }
                        : {
                            backgroundColor: "var(--color-surface-subtle)",
                            color: "var(--color-text-muted)",
                          }
                    }
                  >
                    {svc.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                  style={{ borderColor: "var(--color-border)" }}
                >
                  <div
                    className="text-2xl font-semibold tabular-nums"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {formatRupiah(svc.price)}
                    <span
                      className="text-xs font-normal"
                      style={{
                        fontFamily: "var(--font-sans)",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      {" "}
                      / {svc.unit}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openEditDialog(svc)}
                      className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
                      style={{ borderColor: "var(--color-border-strong)" }}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleActive(svc)}
                      className="rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-50"
                      style={{ borderColor: "var(--color-border-strong)" }}
                    >
                      {svc.isActive ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDeleteService(svc)}
                      aria-label={`Hapus layanan ${svc.name}`}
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
              </article>
            );
          })}
        </section>
      )}

      {/* ADD / EDIT DIALOG */}
      <dialog
        ref={dialogRef}
        aria-labelledby="service-dialog-title"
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
        <form onSubmit={handleSaveService} className="flex flex-col gap-4 p-6">
          <h2
            id="service-dialog-title"
            className="text-xl font-semibold"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {editingId ? "Edit Layanan & Tarif" : "Tambah Layanan Baru"}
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
            <label htmlFor={nameId} className="text-xs font-semibold">
              Nama Layanan *
            </label>
            <input
              id={nameId}
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Mis. Cuci Kering Setrika"
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor={unitId} className="text-xs font-semibold">
                Satuan *
              </label>
              <select
                id={unitId}
                value={unitInput}
                onChange={(e) => setUnitInput(e.target.value as "kg" | "pcs")}
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-primary"
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderColor: "var(--color-border-strong)",
                }}
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="pcs">Satuan (pcs)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor={daysId} className="text-xs font-semibold">
                Estimasi Hari *
              </label>
              <input
                id={daysId}
                type="number"
                min={1}
                max={30}
                required
                value={daysInput}
                onChange={(e) => setDaysInput(e.target.value)}
                className="w-full rounded-lg border px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-primary"
                style={{
                  backgroundColor: "var(--color-bg)",
                  borderColor: "var(--color-border-strong)",
                }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={priceId} className="text-xs font-semibold">
              Harga per Satuan (Rupiah) *
            </label>
            <input
              id={priceId}
              type="number"
              min={500}
              step={500}
              required
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <label
            htmlFor={activeId}
            className="flex cursor-pointer items-center gap-2 text-sm"
            style={{ color: "var(--color-text-secondary)" }}
          >
            <input
              id={activeId}
              type="checkbox"
              checked={activeInput}
              onChange={(e) => setActiveInput(e.target.checked)}
              style={{ accentColor: "var(--color-primary)" }}
            />
            <span>Tampilkan layanan ini pada form pencatatan cucian baru</span>
          </label>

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
              <span>Simpan Layanan</span>
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
