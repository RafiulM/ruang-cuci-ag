"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutList,
  LoaderCircle,
  Lock,
  Search,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { RuangCuciBrandMark } from "@/components/ruang-cuci/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";

export function LoginClient() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const emailId = useId();
  const passwordId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMsg("Masukkan alamat email staff yang valid.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Kata sandi minimal 8 karakter.");
      return;
    }

    setPending(true);
    setErrorMsg("");
    try {
      const result = await authClient.signIn.email({
        email: cleanEmail,
        password,
      });
      if (result.error) {
        setErrorMsg(
          "Email atau kata sandi tidak cocok. Periksa kembali kredensial akun staff Anda.",
        );
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setErrorMsg("Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div
      className="flex min-h-screen flex-col overflow-x-clip"
      style={{
        backgroundColor: "var(--color-bg)",
        color: "var(--color-text)",
      }}
    >
      {/* HEADER */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-md"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--color-bg) 92%, transparent)",
          borderColor: "var(--color-border)",
        }}
      >
        <div className="mx-auto flex min-h-16 w-full max-w-[1200px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            aria-label="Ruang Cuci — Kembali ke Beranda"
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

          <div className="flex items-center gap-2">
            <ThemeToggle variant="icon" />
            <Link
              href="/lacak"
              className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border-strong)",
                color: "var(--color-text)",
              }}
            >
              <Search className="size-4" aria-hidden="true" />
              <span>Lacak Pesanan</span>
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN AUTH SPLIT */}
      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">
          <div className="mx-auto grid max-w-[1020px] gap-6 md:grid-cols-[0.95fr_1.05fr] md:gap-8">
            {/* LEFT: OUTLET CONTEXT PANEL */}
            <section
              aria-label="Informasi Area Staff"
              className="flex flex-col justify-between gap-8 rounded-3xl border p-6 sm:p-8"
              style={{
                backgroundColor: "var(--color-ink)",
                color: "var(--color-text-inverse)",
                borderColor: "var(--color-border-inverse)",
                backgroundImage:
                  "radial-gradient(ellipse 80% 60% at 100% 0%, color-mix(in srgb, var(--color-primary) 34%, transparent), transparent 70%)",
              }}
            >
              <div className="flex flex-col gap-5">
                <span
                  className="inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--color-ink-soft)",
                    borderColor: "var(--color-border-inverse)",
                    color: "var(--color-primary-inverse)",
                  }}
                >
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  Area Khusus Staff Outlet
                </span>

                <div className="flex flex-col gap-3">
                  <h1
                    className="text-3xl font-semibold leading-tight tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Meja kasir rapi, seluruh cucian terpantau.
                  </h1>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--color-text-inverse-muted)" }}
                  >
                    Satu akun staff untuk mencatat cucian kiloan, memperbarui 5
                    tahap pengerjaan, menerbitkan invoice otomatis, dan mencatat
                    pelunasan tunai maupun transfer.
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-1 text-sm">
                  <div className="flex items-start gap-3">
                    <LayoutList
                      className="mt-0.5 size-4 shrink-0"
                      style={{ color: "var(--color-primary-inverse)" }}
                      aria-hidden="true"
                    />
                    <span>
                      Daftar semua cucian aktif langsung tampil begitu Anda
                      masuk.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0"
                      style={{ color: "var(--color-primary-inverse)" }}
                      aria-hidden="true"
                    />
                    <span>
                      Setiap perubahan status dan pelunasan tercatat rapi
                      bersama nama staff dan waktunya.
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Lock
                      className="mt-0.5 size-4 shrink-0"
                      style={{ color: "var(--color-primary-inverse)" }}
                      aria-hidden="true"
                    />
                    <span>
                      Nomor HP dan riwayat pelanggan hanya dapat diakses setelah
                      login.
                    </span>
                  </div>
                </div>
              </div>

              <div
                className="flex flex-col gap-1.5 rounded-xl border p-4"
                style={{
                  backgroundColor: "var(--color-ink-soft)",
                  borderColor: "var(--color-border-inverse)",
                }}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                  <span>Ruang Cuci — Portal Staff</span>
                  <span
                    className="font-mono"
                    style={{ color: "var(--color-primary-inverse)" }}
                  >
                    Sesi Terproteksi
                  </span>
                </div>
                <p
                  className="text-xs"
                  style={{ color: "var(--color-text-inverse-muted)" }}
                >
                  Data tersimpan langsung di database PostgreSQL outlet.
                </p>
              </div>
            </section>

            {/* RIGHT: LOGIN FORM CARD */}
            <section
              aria-labelledby="login-form-heading"
              className="flex flex-col justify-between gap-6 rounded-3xl border p-6 shadow-sm sm:p-8"
              style={{
                backgroundColor: "var(--color-surface-elevated)",
                borderColor: "var(--color-border)",
              }}
            >
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <h2
                    id="login-form-heading"
                    className="text-2xl font-semibold"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Masuk Dashboard Staff
                  </h2>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Masukkan email dan kata sandi akun staff yang terdaftar di
                    outlet.
                  </p>
                </div>

                <form
                  onSubmit={handleSubmit}
                  noValidate
                  aria-busy={pending}
                  className="flex flex-col gap-4"
                >
                  {errorMsg ? (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-lg border px-4 py-3 text-sm"
                      style={{
                        backgroundColor: "var(--color-danger-soft)",
                        borderColor: "var(--color-danger)",
                        color: "var(--color-danger-text)",
                      }}
                    >
                      <AlertCircle
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{errorMsg}</span>
                    </div>
                  ) : null}

                  <fieldset disabled={pending} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={emailId}
                        className="text-sm font-semibold"
                      >
                        Email Staff
                      </label>
                      <input
                        id={emailId}
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg("");
                        }}
                        placeholder="staff@ruangcuci.id"
                        className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-primary"
                        style={{
                          backgroundColor: "var(--color-surface-elevated)",
                          borderColor: "var(--color-border-strong)",
                        }}
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor={passwordId}
                        className="text-sm font-semibold"
                      >
                        Kata Sandi
                      </label>
                      <div className="relative">
                        <input
                          id={passwordId}
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errorMsg) setErrorMsg("");
                          }}
                          placeholder="Minimal 8 karakter"
                          className="w-full rounded-lg border py-2.5 pr-11 pl-3.5 text-sm outline-none transition-colors focus:border-primary"
                          style={{
                            backgroundColor: "var(--color-surface-elevated)",
                            borderColor: "var(--color-border-strong)",
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword
                              ? "Sembunyikan kata sandi"
                              : "Tampilkan kata sandi"
                          }
                          aria-pressed={showPassword}
                          className="absolute top-1/2 right-2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md transition-colors hover:bg-secondary"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {showPassword ? (
                            <EyeOff className="size-4" aria-hidden="true" />
                          ) : (
                            <Eye className="size-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={pending}
                      className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold shadow-xs transition-colors disabled:opacity-60"
                      style={{
                        backgroundColor: "var(--color-primary)",
                        borderColor: "var(--color-primary)",
                        color: "var(--color-text-inverse)",
                      }}
                    >
                      {pending ? (
                        <>
                          <LoaderCircle
                            className="size-4 animate-spin motion-reduce:animate-none"
                            aria-hidden="true"
                          />
                          <span>Memverifikasi…</span>
                        </>
                      ) : (
                        <>
                          <span>Masuk ke Dashboard</span>
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </fieldset>
                </form>

                <p
                  className="text-center text-sm"
                  style={{ color: "var(--color-text-secondary)" }}
                >
                  Belum punya akun staff outlet?{" "}
                  <Link
                    href="/sign-up"
                    className="font-semibold underline underline-offset-4"
                    style={{ color: "var(--color-primary-text)" }}
                  >
                    Buat akun staff
                  </Link>
                </p>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs"
                style={{
                  borderColor: "var(--color-border)",
                  color: "var(--color-text-muted)",
                }}
              >
                <span>Pelanggan tidak memerlukan akun untuk cek cucian.</span>
                <Link
                  href="/lacak"
                  className="font-semibold hover:underline"
                  style={{ color: "var(--color-primary-text)" }}
                >
                  Buka Halaman Lacak →
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
