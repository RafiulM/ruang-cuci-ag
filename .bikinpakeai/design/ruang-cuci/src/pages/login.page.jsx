import { useState, useId } from 'react';

export const fonts = [
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
];

export const css = `
:scope {
  box-sizing: border-box;
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

:scope *,
:scope *::before,
:scope *::after {
  box-sizing: border-box;
}

:scope ::selection {
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

.lg-header {
  position: sticky;
  top: var(--space-0);
  z-index: 20;
  background-color: color-mix(in srgb, var(--color-bg) 92%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-border);
}

.lg-container {
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: var(--space-6);
}

.lg-brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  text-decoration: none;
  color: var(--color-text);
  border-radius: var(--radius-sm);
  transition: opacity 150ms ease;
}

.lg-brand:hover {
  opacity: 0.85;
}

.lg-brand:focus-visible,
.lg-btn:focus-visible,
.lg-input:focus-visible,
.lg-link:focus-visible,
.lg-eye-btn:focus-visible,
.lg-demo-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.lg-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5);
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-snug);
  text-decoration: none;
  cursor: pointer;
  border: 1px solid var(--color-border-strong);
  transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform 160ms ease;
}

.lg-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.lg-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  box-shadow: 0 2px 8px color-mix(in srgb, var(--color-primary) 22%, transparent);
}

.lg-btn-primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.lg-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.lg-btn-secondary:hover:not(:disabled) {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.lg-demo-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--color-primary) 35%, transparent);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.lg-demo-btn:hover {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-primary);
}

.lg-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.lg-input:hover {
  border-color: var(--color-text-secondary);
}

.lg-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 16%, transparent);
}

.lg-input[aria-invalid="true"] {
  border-color: var(--color-danger);
}

.lg-eye-btn {
  position: absolute;
  right: var(--space-2);
  top: 50%;
  transform: translateY(-50%);
  width: var(--space-8);
  height: var(--space-8);
  border-radius: var(--radius-xs);
  border: 1px solid color-mix(in srgb, var(--color-bg) 0%, transparent);
  background-color: color-mix(in srgb, var(--color-bg) 0%, transparent);
  color: var(--color-text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: color 150ms ease, background-color 150ms ease;
}

.lg-eye-btn:hover {
  color: var(--color-text);
  background-color: var(--color-surface);
}

.lg-link {
  color: var(--color-primary-text);
  text-decoration: none;
  font-weight: var(--weight-semibold);
  border-radius: var(--radius-xs);
  transition: color 150ms ease;
}

.lg-link:hover {
  color: var(--color-primary-hover);
  text-decoration: underline;
}

.lg-split {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: var(--space-8);
  align-items: stretch;
  max-width: 1020px;
  margin-inline: auto;
}

.lg-main {
  padding-block: var(--space-12) var(--space-16);
}

.lg-panel-pad {
  padding: var(--space-8);
}

@media (max-width: 880px) {
  .lg-split {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-6);
  }

  .lg-main {
    padding-block: var(--space-8) var(--space-12);
  }

  .lg-panel-pad {
    padding: var(--space-6);
  }
}

@media (max-width: 640px) {
  .lg-container {
    padding-inline: var(--space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lg-brand,
  .lg-btn,
  .lg-demo-btn,
  .lg-input,
  .lg-eye-btn,
  .lg-link {
    transition: none;
  }
}
`;

function BrandMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--color-primary)" />
      <path
        d="M9 11.5C11.5 9.8 14 9.8 16 11.5C18 13.2 20.5 13.2 23 11.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M9 16.5C11.5 14.8 14 14.8 16 16.5C18 18.2 20.5 18.2 23 16.5"
        stroke="var(--color-text-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M11.5 21.5H20.5"
        stroke="var(--color-primary-inverse)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Page() {
  const [email, setEmail] = useState('dina@ruangcuci.id');
  const [password, setPassword] = useState('melati2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [signedInStaff, setSignedInStaff] = useState(null);

  const emailId = useId();
  const passwordId = useId();
  const rememberId = useId();

  function handleFillDemo() {
    setEmail('dina@ruangcuci.id');
    setPassword('melati2026');
    setErrorMsg('');
    setSignedInStaff(null);
  }

  function handleClearForm() {
    setEmail('');
    setPassword('');
    setErrorMsg('');
    setSignedInStaff(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setErrorMsg('Masukkan alamat email staff yang valid.');
      setSignedInStaff(null);
      return;
    }
    if (password.trim().length < 6) {
      setErrorMsg('Kata sandi minimal 6 karakter. Coba gunakan akun demo di bawah.');
      setSignedInStaff(null);
      return;
    }
    if (cleanEmail === 'salah@ruangcuci.id') {
      setErrorMsg('Email atau kata sandi tidak cocok dengan akun staff outlet.');
      setSignedInStaff(null);
      return;
    }

    setErrorMsg('');
    setSignedInStaff({
      name: cleanEmail === 'dina@ruangcuci.id' ? 'Dina Kartika' : 'Staff Outlet',
      email: cleanEmail,
      role: 'Staff Kasir',
    });
  }

  return (
    <div
      data-node-id="login.root"
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
        fontFamily: 'var(--font-sans)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* TOP BAR */}
      <header className="lg-header" data-node-id="login.header">
        <div
          className="lg-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
            minHeight: 'var(--space-16)',
            paddingBlock: 'var(--space-3)',
          }}
        >
          <a href="#/" className="lg-brand" aria-label="Ruang Cuci — Kembali ke Beranda">
            <BrandMark />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xl)',
                fontWeight: 'var(--weight-semibold)',
              }}
            >
              Ruang Cuci
            </span>
          </a>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <a
              href="#/lacak"
              className="lg-btn lg-btn-secondary"
              data-action="header-open-tracker"
            >
              <iconify-icon icon="lucide:search" aria-hidden="true"></iconify-icon>
              <span>Lacak Pesanan</span>
            </a>
          </div>
        </div>
      </header>

      {/* MAIN AUTH SPLIT */}
      <main className="lg-main" style={{ flex: 1 }}>
        <div className="lg-container">
          <div className="lg-split" data-node-id="login.split">
            {/* LEFT: OUTLET CONTEXT PANEL */}
            <section
              aria-label="Informasi Area Staff"
              className="lg-panel-pad"
              data-node-id="login.outlet-panel"
              style={{
                backgroundColor: 'var(--color-ink)',
                color: 'var(--color-text-inverse)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border-inverse)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 'var(--space-8)',
                backgroundImage:
                  'radial-gradient(ellipse 80% 60% at 100% 0%, color-mix(in srgb, var(--color-primary) 34%, transparent), color-mix(in srgb, var(--color-ink) 0%, transparent) 70%)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-2)',
                    alignSelf: 'flex-start',
                    padding: 'var(--space-1) var(--space-3)',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--color-ink-soft)',
                    border: '1px solid var(--color-border-inverse)',
                    color: 'var(--color-primary-inverse)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-semibold)',
                  }}
                >
                  <iconify-icon icon="lucide:shield-check" aria-hidden="true"></iconify-icon>
                  Area Khusus Staff Outlet
                </span>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  <h1
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-3xl)',
                      fontWeight: 'var(--weight-semibold)',
                      lineHeight: 'var(--leading-tight)',
                      letterSpacing: 'var(--tracking-tight)',
                      margin: 'var(--space-0)',
                    }}
                  >
                    Meja kasir rapi, seluruh cucian terpantau.
                  </h1>
                  <p
                    style={{
                      fontSize: 'var(--text-sm)',
                      lineHeight: 'var(--leading-normal)',
                      color: 'var(--color-text-inverse-muted)',
                      margin: 'var(--space-0)',
                    }}
                  >
                    Satu akun staff untuk mencatat cucian kiloan, memperbarui 5 tahap pengerjaan, menerbitkan invoice otomatis, dan mencatat pelunasan tunai maupun transfer.
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-3)',
                    paddingTop: 'var(--space-2)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                    <iconify-icon
                      icon="lucide:layout-list"
                      aria-hidden="true"
                      style={{ color: 'var(--color-primary-inverse)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <span style={{ fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text-inverse)' }}>
                      Daftar semua cucian aktif langsung tampil begitu Anda masuk.
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                    <iconify-icon
                      icon="lucide:check-circle-2"
                      aria-hidden="true"
                      style={{ color: 'var(--color-primary-inverse)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <span style={{ fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text-inverse)' }}>
                      Setiap perubahan status dan pelunasan tercatat rapi bersama nama staff dan waktunya.
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                    <iconify-icon
                      icon="lucide:lock"
                      aria-hidden="true"
                      style={{ color: 'var(--color-primary-inverse)', fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <span style={{ fontSize: 'var(--text-sm)', lineHeight: 'var(--leading-normal)', color: 'var(--color-text-inverse)' }}>
                      Nomor HP dan riwayat pelanggan hanya dapat diakses setelah login.
                    </span>
                  </div>
                </div>
              </div>

              <div
                data-node-id="login.outlet-snapshot"
                style={{
                  backgroundColor: 'var(--color-ink-soft)',
                  border: '1px solid var(--color-border-inverse)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-4)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-2)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-inverse)' }}>
                    Ruang Cuci — Outlet Melati
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-primary-inverse)',
                    }}
                  >
                    Aktif Hari Ini
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-inverse-muted)',
                  }}
                >
                  6 cucian aktif • 2 siap diambil • 3 belum lunas
                </div>
              </div>
            </section>

            {/* RIGHT: LOGIN FORM CARD */}
            <section
              aria-labelledby="login-form-heading"
              className="lg-panel-pad"
              data-node-id="login.form-card"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)',
                boxShadow: '0 12px 32px color-mix(in srgb, var(--color-ink) 6%, transparent)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 'var(--space-6)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <h2
                    id="login-form-heading"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-2xl)',
                      fontWeight: 'var(--weight-semibold)',
                      margin: 'var(--space-0)',
                      color: 'var(--color-text)',
                    }}
                  >
                    Masuk Dashboard Staff
                  </h2>
                  <p
                    style={{
                      fontSize: 'var(--text-sm)',
                      lineHeight: 'var(--leading-normal)',
                      color: 'var(--color-text-secondary)',
                      margin: 'var(--space-0)',
                    }}
                  >
                    Masukkan email dan kata sandi akun staff yang terdaftar di outlet.
                  </p>
                </div>

                {signedInStaff ? (
                  <div
                    role="status"
                    data-node-id="login.success-state"
                    style={{
                      backgroundColor: 'var(--color-success-soft)',
                      border: '1px solid var(--color-success)',
                      borderRadius: 'var(--radius-md)',
                      padding: 'var(--space-5)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-4)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                      <iconify-icon
                        icon="lucide:check-circle-2"
                        aria-hidden="true"
                        style={{ color: 'var(--color-success-text)', fontSize: 'var(--text-2xl)', flexShrink: 0 }}
                      ></iconify-icon>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                        <strong style={{ fontSize: 'var(--text-base)', color: 'var(--color-success-text)' }}>
                          Sesi staff terverifikasi
                        </strong>
                        <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-normal)' }}>
                          Selamat bertugas, {signedInStaff.name} ({signedInStaff.email}). Lanjutkan ke daftar cucian aktif hari ini.
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                      <a
                        href="#/dashboard"
                        className="lg-btn lg-btn-primary"
                        data-action="proceed-to-dashboard"
                      >
                        <span>Buka Dashboard Cucian</span>
                        <iconify-icon icon="lucide:arrow-right" aria-hidden="true"></iconify-icon>
                      </a>
                      <button
                        type="button"
                        className="lg-btn lg-btn-secondary"
                        data-action="reset-login-demo"
                        onClick={handleClearForm}
                      >
                        Ganti Akun
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmit}
                    noValidate
                    data-node-id="login.form"
                    style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
                  >
                    {errorMsg ? (
                      <div
                        role="alert"
                        data-node-id="login.error-banner"
                        style={{
                          backgroundColor: 'var(--color-danger-soft)',
                          border: '1px solid var(--color-danger)',
                          color: 'var(--color-danger-text)',
                          borderRadius: 'var(--radius-sm)',
                          padding: 'var(--space-3) var(--space-4)',
                          fontSize: 'var(--text-sm)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 'var(--space-2)',
                        }}
                      >
                        <iconify-icon icon="lucide:alert-circle" aria-hidden="true" style={{ flexShrink: 0 }}></iconify-icon>
                        <span>{errorMsg}</span>
                      </div>
                    ) : null}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      <label
                        htmlFor={emailId}
                        style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}
                      >
                        Email Staff
                      </label>
                      <input
                        id={emailId}
                        type="email"
                        className="lg-input"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errorMsg) setErrorMsg('');
                        }}
                        placeholder="dina@ruangcuci.id"
                        autoComplete="email"
                        aria-invalid={Boolean(errorMsg && (!email.trim() || !email.includes('@')))}
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      <label
                        htmlFor={passwordId}
                        style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}
                      >
                        Kata Sandi
                      </label>
                      <div style={{ position: 'relative' }}>
                        <input
                          id={passwordId}
                          type={showPassword ? 'text' : 'password'}
                          className="lg-input"
                          style={{ paddingRight: 'var(--space-12)' }}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errorMsg) setErrorMsg('');
                          }}
                          placeholder="Masukkan kata sandi"
                          autoComplete="current-password"
                          aria-invalid={Boolean(errorMsg && password.trim().length < 6)}
                          required
                        />
                        <button
                          type="button"
                          className="lg-eye-btn"
                          aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                          aria-pressed={showPassword}
                          data-action="toggle-password-visibility"
                          onClick={() => setShowPassword((prev) => !prev)}
                        >
                          <iconify-icon icon={showPassword ? 'lucide:eye-off' : 'lucide:eye'} aria-hidden="true"></iconify-icon>
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 'var(--space-3)',
                        flexWrap: 'wrap',
                      }}
                    >
                      <label
                        htmlFor={rememberId}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 'var(--space-2)',
                          fontSize: 'var(--text-sm)',
                          color: 'var(--color-text-secondary)',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          id={rememberId}
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          style={{ accentColor: 'var(--color-primary)' }}
                        />
                        <span>Tetap masuk di perangkat kasir ini</span>
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="lg-btn lg-btn-primary"
                      style={{ width: '100%', paddingBlock: 'var(--space-3)' }}
                      data-action="submit-staff-login"
                    >
                      <span>Masuk ke Dashboard</span>
                      <iconify-icon icon="lucide:arrow-right" aria-hidden="true"></iconify-icon>
                    </button>

                    {/* QUICK DEMO CREDENTIALS */}
                    <div
                      data-node-id="login.demo-helper"
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: 'var(--space-3) var(--space-4)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 'var(--space-2)',
                      }}
                    >
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                        Uji cepat prototipe (Dina — Staff):
                      </span>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                        <button
                          type="button"
                          className="lg-demo-btn"
                          data-action="fill-demo-credentials"
                          onClick={handleFillDemo}
                        >
                          <iconify-icon icon="lucide:sparkles" aria-hidden="true"></iconify-icon>
                          Isi Akun Demo
                        </button>
                        <button
                          type="button"
                          className="lg-demo-btn"
                          data-action="simulate-wrong-login"
                          onClick={() => {
                            setEmail('salah@ruangcuci.id');
                            setPassword('123456');
                            setErrorMsg('Email atau kata sandi tidak cocok dengan akun staff outlet.');
                          }}
                        >
                          Uji Galat
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              <div
                data-node-id="login.customer-footer"
                style={{
                  paddingTop: 'var(--space-4)',
                  borderTop: '1px solid var(--color-border)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-2)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-muted)',
                }}
              >
                <span>Pelanggan tidak memerlukan akun untuk cek cucian.</span>
                <a href="#/lacak" className="lg-link" data-action="footer-go-tracker">
                  Buka Halaman Lacak →
                </a>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
