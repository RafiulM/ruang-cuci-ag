"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LoaderCircle, Save, ShieldCheck } from "lucide-react";
import { RuangCuciBrandMark } from "@/components/ruang-cuci/brand-mark";
import { formatDateTime } from "@/components/ruang-cuci/formatters";

interface OutletData {
  name: string;
  address: string;
  phone: string;
  invoiceFooter: string;
  updatedAt: string | null;
}

export function PengaturanClient({
  initialOutlet,
  staffUser,
}: {
  initialOutlet: OutletData;
  staffUser: { name: string; email: string; role: string };
}) {
  const router = useRouter();
  const [saved, setSaved] = useState<OutletData>(initialOutlet);
  const [name, setName] = useState(initialOutlet.name);
  const [address, setAddress] = useState(initialOutlet.address);
  const [phone, setPhone] = useState(initialOutlet.phone);
  const [invoiceFooter, setInvoiceFooter] = useState(
    initialOutlet.invoiceFooter,
  );
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const nameId = useId();
  const addressId = useId();
  const phoneId = useId();
  const footerId = useId();

  const isDirty =
    name !== saved.name ||
    address !== saved.address ||
    phone !== saved.phone ||
    invoiceFooter !== saved.invoiceFooter;

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setErrorMsg("Nama outlet wajib diisi.");
      setSaveMessage("");
      return;
    }

    setSaving(true);
    setErrorMsg("");
    setSaveMessage("");
    try {
      const res = await fetch("/api/outlet-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          address: address.trim(),
          phone: phone.trim(),
          invoiceFooter: invoiceFooter.trim() || null,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          body?.error?.message || "Gagal menyimpan pengaturan outlet.",
        );
      }

      const nextSaved: OutletData = {
        name: body.data.name,
        address: body.data.address,
        phone: body.data.phone,
        invoiceFooter: body.data.invoiceFooter ?? "",
        updatedAt: body.data.updatedAt ?? new Date().toISOString(),
      };
      setSaved(nextSaved);
      setName(nextSaved.name);
      setAddress(nextSaved.address);
      setPhone(nextSaved.phone);
      setInvoiceFooter(nextSaved.invoiceFooter);
      setSaveMessage(
        "Identitas outlet disimpan. Seluruh invoice dan halaman lacak memakai informasi ini.",
      );
      router.refresh();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Gagal menyimpan pengaturan.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleResetForm() {
    setName(saved.name);
    setAddress(saved.address);
    setPhone(saved.phone);
    setInvoiceFooter(saved.invoiceFooter);
    setErrorMsg("");
    setSaveMessage("");
  }

  return (
    <div>
      <div className="mb-6">
        <h1
          className="text-3xl font-semibold leading-tight tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Pengaturan Outlet
        </h1>
        <p
          className="mt-1 text-sm"
          style={{ color: "var(--color-text-secondary)" }}
        >
          Atur identitas outlet dan catatan kaki yang otomatis dicetak pada
          invoice dan halaman lacak pelanggan.
        </p>
      </div>

      {saveMessage ? (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: "var(--color-success-soft)",
            borderColor: "var(--color-success)",
            color: "var(--color-success-text)",
          }}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            <span>{saveMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSaveMessage("")}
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

      <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_0.9fr]">
        {/* FORM */}
        <form
          onSubmit={handleSave}
          noValidate
          className="flex flex-col gap-5 rounded-2xl border p-6"
          style={{
            backgroundColor: "var(--color-surface-elevated)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              className="text-xl font-semibold"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Identitas Outlet
            </h2>
            {isDirty ? (
              <span
                className="rounded-full px-3 py-1 text-xs font-semibold"
                style={{
                  backgroundColor: "var(--color-accent-soft)",
                  color: "var(--color-accent-text)",
                }}
              >
                Perubahan belum disimpan
              </span>
            ) : saved.updatedAt ? (
              <span
                className="text-xs tabular-nums"
                style={{ color: "var(--color-text-muted)" }}
              >
                Tersimpan: {formatDateTime(saved.updatedAt)}
              </span>
            ) : null}
          </div>

          {errorMsg ? (
            <div
              role="alert"
              className="rounded-lg border px-4 py-3 text-sm"
              style={{
                backgroundColor: "var(--color-danger-soft)",
                borderColor: "var(--color-danger)",
                color: "var(--color-danger-text)",
              }}
            >
              {errorMsg}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label htmlFor={nameId} className="text-sm font-semibold">
              Nama Outlet *
            </label>
            <input
              id={nameId}
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ruang Cuci — Outlet Melati"
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={addressId} className="text-sm font-semibold">
              Alamat Outlet
            </label>
            <textarea
              id={addressId}
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Alamat lengkap outlet untuk pelanggan mengambil cucian"
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={phoneId} className="text-sm font-semibold">
              Nomor Telepon / WhatsApp Outlet
            </label>
            <input
              id={phoneId}
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0811-2233-4455"
              className="w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tabular-nums outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor={footerId} className="text-sm font-semibold">
              Catatan Kaki Invoice
            </label>
            <textarea
              id={footerId}
              rows={3}
              value={invoiceFooter}
              onChange={(e) => setInvoiceFooter(e.target.value)}
              placeholder="Pesan terima kasih, jam buka, atau ketentuan klaim cucian"
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            />
            <span
              className="text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Ditampilkan di bagian bawah setiap invoice cetak dan halaman lacak
              pelanggan.
            </span>
          </div>

          <div
            className="flex flex-wrap justify-between gap-3 border-t pt-4"
            style={{ borderColor: "var(--color-border)" }}
          >
            <button
              type="button"
              disabled={!isDirty || saving}
              onClick={handleResetForm}
              className="rounded-lg border px-4 py-2.5 text-sm font-semibold hover:bg-secondary disabled:opacity-50"
              style={{ borderColor: "var(--color-border-strong)" }}
            >
              Batalkan Perubahan
            </button>
            <button
              type="submit"
              disabled={!isDirty || saving}
              className="inline-flex items-center gap-2 rounded-lg border px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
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
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>

        {/* LIVE INVOICE PREVIEW + STAFF ACCOUNT */}
        <aside
          aria-label="Pratinjau langsung pada invoice"
          className="flex flex-col gap-5 lg:sticky lg:top-6"
        >
          <div
            className="flex flex-col gap-4 rounded-2xl border p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              borderColor: "var(--color-border-strong)",
            }}
          >
            <div
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--color-primary-text)" }}
            >
              Pratinjau Langsung di Invoice
            </div>

            <div
              className="flex flex-col gap-4 rounded-xl border border-dashed p-5"
              style={{
                backgroundColor: "var(--color-bg)",
                borderColor: "var(--color-border-strong)",
              }}
            >
              <div
                className="flex items-start gap-3 border-b border-dashed pb-3"
                style={{ borderColor: "var(--color-border-strong)" }}
              >
                <RuangCuciBrandMark size={28} />
                <div>
                  <div
                    className="text-base font-semibold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {name.trim() || "Nama Outlet"}
                  </div>
                  <div
                    className="mt-0.5 text-xs leading-relaxed"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    {address.trim() || "Alamat outlet belum diisi"}
                  </div>
                  <div
                    className="mt-0.5 font-mono text-xs tabular-nums"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Telp: {phone.trim() || "-"}
                  </div>
                </div>
              </div>

              <div
                className="flex justify-between text-xs"
                style={{ color: "var(--color-text-secondary)" }}
              >
                <span>Cuci Kering Setrika • 3,5 kg</span>
                <strong className="font-mono text-foreground tabular-nums">
                  Rp 28.000
                </strong>
              </div>

              <div
                className="border-t border-dashed pt-3 text-center text-xs leading-relaxed"
                style={{
                  borderColor: "var(--color-border-strong)",
                  color: "var(--color-text-muted)",
                }}
              >
                {invoiceFooter.trim() || "Catatan kaki invoice kosong"}
              </div>
            </div>
          </div>

          <div
            className="flex flex-col gap-3 rounded-2xl border p-5"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="size-4"
                style={{ color: "var(--color-primary-text)" }}
                aria-hidden="true"
              />
              <strong className="text-sm">Akun Staff Aktif</strong>
            </div>
            <div
              className="flex flex-col gap-1 text-xs"
              style={{ color: "var(--color-text-secondary)" }}
            >
              <span>
                Nama:{" "}
                <strong className="text-foreground">{staffUser.name}</strong>
              </span>
              <span>
                Email:{" "}
                <span className="font-mono text-foreground">
                  {staffUser.email}
                </span>
              </span>
              <span>
                Peran:{" "}
                <strong style={{ color: "var(--color-primary-text)" }}>
                  {staffUser.role}
                </strong>
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
