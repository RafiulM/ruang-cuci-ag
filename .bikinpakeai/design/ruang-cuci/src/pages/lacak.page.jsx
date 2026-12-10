import { useState, useMemo, useId } from 'react';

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

.lk-container {
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding-inline: var(--space-6);
}

.lk-header {
  position: sticky;
  top: var(--space-0);
  z-index: 20;
  background-color: color-mix(in srgb, var(--color-bg) 92%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-border);
}

.lk-brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  text-decoration: none;
  color: var(--color-text);
  border-radius: var(--radius-sm);
  transition: opacity 150ms ease;
}

.lk-brand:hover {
  opacity: 0.85;
}

.lk-brand:focus-visible,
.lk-btn:focus-visible,
.lk-input:focus-visible,
.lk-chip:focus-visible,
.lk-nav-link:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.lk-nav-link {
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  transition: color 150ms ease, background-color 150ms ease;
}

.lk-nav-link:hover {
  color: var(--color-primary-text);
  background-color: var(--color-surface);
}

.lk-btn {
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
  white-space: nowrap;
  transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform 160ms ease;
}

.lk-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.lk-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  box-shadow: 0 2px 8px color-mix(in srgb, var(--color-primary) 22%, transparent);
}

.lk-btn-primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.lk-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.lk-btn-secondary:hover:not(:disabled) {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.lk-btn-sm {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
}

.lk-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  transition: border-color 150ms ease, box-shadow 150ms ease;
}

.lk-input:hover {
  border-color: var(--color-text-secondary);
}

.lk-input:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 16%, transparent);
}

.lk-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.lk-chip:hover {
  background-color: var(--color-surface);
  border-color: var(--color-primary);
  color: var(--color-text);
}

.lk-chip[aria-pressed="true"] {
  background-color: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
  font-weight: var(--weight-semibold);
}

.lk-form-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  gap: var(--space-4);
  align-items: end;
}

.lk-result-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr);
  gap: var(--space-6);
  align-items: start;
}

.lk-stage-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-2);
}

.lk-tabular {
  font-variant-numeric: tabular-nums;
}

@media (max-width: 960px) {
  .lk-result-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 760px) {
  .lk-form-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .lk-stage-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
  }
}

@media (max-width: 640px) {
  .lk-container {
    padding-inline: var(--space-4);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lk-brand,
  .lk-nav-link,
  .lk-btn,
  .lk-input,
  .lk-chip {
    transition: none;
  }
}
`;

const STATUS_STAGES = [
  { id: 'diterima', label: 'Diterima', short: 'Diterima', icon: 'lucide:inbox' },
  { id: 'dicuci', label: 'Dicuci', short: 'Dicuci', icon: 'lucide:waves' },
  { id: 'dikeringkan', label: 'Dikeringkan / Disetrika', short: 'Disetrika', icon: 'lucide:wind' },
  { id: 'siap_diambil', label: 'Siap Diambil', short: 'Siap Diambil', icon: 'lucide:package-check' },
  { id: 'sudah_diambil', label: 'Sudah Diambil', short: 'Diambil', icon: 'lucide:check-circle-2' },
];

const PUBLIC_ORDERS = [
  {
    id: 'ord-1',
    orderCode: 'LDY-240612-001',
    invoiceNumber: 'INV-240612-001',
    customerFirstName: 'Sari W.',
    phone: '0812-3456-7890',
    statusIndex: 3,
    statusMessage: 'Cucian Anda sudah selesai, wangi, dan rapi di rak penyimpanan. Silakan datang ke Outlet Melati dengan menunjukkan kode pesanan ini.',
    intakeDate: '10 Jun 2026, 09:15',
    estimatedDone: '12 Jun 2026, 17:00',
    completedAt: null,
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    paidAt: null,
    note: 'Pewangi lembut, lipat rapi',
    items: [
      { id: 'it-1', serviceName: 'Cuci Kering Setrika', qtyLabel: '3,5 kg', unitPrice: 8000, subtotal: 28000 },
    ],
    totalAmount: 28000,
    timeline: [
      { stageIndex: 0, time: '10 Jun, 09:15', label: 'Cucian diterima di kasir' },
      { stageIndex: 1, time: '11 Jun, 08:30', label: 'Masuk antrean mesin cuci' },
      { stageIndex: 2, time: '12 Jun, 10:15', label: 'Pengeringan & setrika uap selesai' },
      { stageIndex: 3, time: '12 Jun, 14:20', label: 'Siap diambil di rak B-04' },
    ],
  },
  {
    id: 'ord-2',
    orderCode: 'LDY-240612-002',
    invoiceNumber: 'INV-240612-002',
    customerFirstName: 'Budi S.',
    phone: '0813-9876-5432',
    statusIndex: 1,
    statusMessage: 'Cucian Express Anda sedang diproses di mesin cuci sesuai catatan tanpa pewangi.',
    intakeDate: '12 Jun 2026, 08:40',
    estimatedDone: '13 Jun 2026, 10:00',
    completedAt: null,
    paymentStatus: 'lunas',
    paymentMethod: 'Transfer',
    paidAt: '12 Jun 2026, 08:42',
    note: 'Jangan pakai pewangi',
    items: [
      { id: 'it-2', serviceName: 'Cuci Setrika Express', qtyLabel: '2,0 kg', unitPrice: 12000, subtotal: 24000 },
    ],
    totalAmount: 24000,
    timeline: [
      { stageIndex: 0, time: '12 Jun, 08:40', label: 'Cucian diterima di kasir (Express 1 Hari)' },
      { stageIndex: 1, time: '12 Jun, 11:05', label: 'Sedang dicuci (tanpa pewangi)' },
    ],
  },
  {
    id: 'ord-4',
    orderCode: 'LDY-240610-014',
    invoiceNumber: 'INV-240610-014',
    customerFirstName: 'Hendra W.',
    phone: '0811-7788-9900',
    statusIndex: 4,
    statusMessage: 'Cucian telah diambil dan tagihan tercatat lunas. Terima kasih sudah mencuci di Ruang Cuci.',
    intakeDate: '08 Jun 2026, 15:20',
    estimatedDone: '10 Jun 2026, 17:00',
    completedAt: '10 Jun 2026, 18:10',
    paymentStatus: 'lunas',
    paymentMethod: 'Tunai',
    paidAt: '10 Jun 2026, 18:08',
    note: 'Pisahkan kemeja kerja',
    items: [
      { id: 'it-4a', serviceName: 'Cuci Kering Setrika', qtyLabel: '4,0 kg', unitPrice: 8000, subtotal: 32000 },
      { id: 'it-4b', serviceName: 'Bed Cover Besar', qtyLabel: '1 pcs', unitPrice: 25000, subtotal: 25000 },
    ],
    totalAmount: 57000,
    timeline: [
      { stageIndex: 0, time: '08 Jun, 15:20', label: 'Cucian diterima di kasir' },
      { stageIndex: 1, time: '09 Jun, 09:00', label: 'Masuk mesin cuci' },
      { stageIndex: 2, time: '10 Jun, 09:45', label: 'Pengeringan & setrika rapi' },
      { stageIndex: 3, time: '10 Jun, 13:30', label: 'Siap diambil di rak A-02' },
      { stageIndex: 4, time: '10 Jun, 18:10', label: 'Sudah diambil oleh pelanggan' },
    ],
  },
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

function normalizePhone(raw) {
  return raw.replace(/[^0-9]/g, '');
}

function BrandMark() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--color-primary)" />
      <path d="M9 11.5C11.5 9.8 14 9.8 16 11.5C18 13.2 20.5 13.2 23 11.5" stroke="var(--color-text-inverse)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9 16.5C11.5 14.8 14 14.8 16 16.5C18 18.2 20.5 18.2 23 16.5" stroke="var(--color-text-inverse)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11.5 21.5H20.5" stroke="var(--color-primary-inverse)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export default function Page() {
  const [codeInput, setCodeInput] = useState('LDY-240612-001');
  const [phoneInput, setPhoneInput] = useState('0812-3456-7890');
  const [submitted, setSubmitted] = useState({
    code: 'LDY-240612-001',
    phone: '0812-3456-7890',
    hasSearched: true,
  });
  const [copiedCode, setCopiedCode] = useState(false);

  const codeFieldId = useId();
  const phoneFieldId = useId();

  const matchedOrder = useMemo(() => {
    if (!submitted.hasSearched) return null;
    const cleanCode = submitted.code.trim().toUpperCase();
    const cleanPhone = normalizePhone(submitted.phone);
    if (!cleanCode || !cleanPhone) return null;

    return (
      PUBLIC_ORDERS.find(
        (ord) =>
          (ord.orderCode.toUpperCase() === cleanCode ||
            ord.invoiceNumber.toUpperCase() === cleanCode) &&
          normalizePhone(ord.phone) === cleanPhone
      ) || null
    );
  }, [submitted]);

  function handleSearch(event) {
    event.preventDefault();
    setCopiedCode(false);
    setSubmitted({
      code: codeInput,
      phone: phoneInput,
      hasSearched: true,
    });
  }

  function handleQuickDemo(code, phone) {
    setCodeInput(code);
    setPhoneInput(phone);
    setCopiedCode(false);
    setSubmitted({
      code,
      phone,
      hasSearched: true,
    });
  }

  function handleReset() {
    setCodeInput('');
    setPhoneInput('');
    setCopiedCode(false);
    setSubmitted({ code: '', phone: '', hasSearched: false });
  }

  function handleCopyCode() {
    if (!matchedOrder) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(matchedOrder.orderCode).catch(() => {});
    }
    setCopiedCode(true);
  }

  const activeStage = matchedOrder ? STATUS_STAGES[matchedOrder.statusIndex] : null;
  const isReadyOrDone = matchedOrder && matchedOrder.statusIndex >= 3;

  return (
    <div
      data-node-id="lacak.root"
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
        fontFamily: 'var(--font-sans)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* PUBLIC HEADER */}
      <header className="lk-header" data-node-id="lacak.header">
        <div
          className="lk-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
            minHeight: 'var(--space-16)',
            paddingBlock: 'var(--space-3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            <a href="#/" className="lk-brand" aria-label="Ruang Cuci — Beranda">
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
            <span
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--weight-semibold)',
                color: 'var(--color-primary-text)',
                backgroundColor: 'var(--color-primary-soft)',
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: 'var(--radius-pill)',
              }}
            >
              Lacak Pelanggan • Tanpa Login
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <a href="#/" className="lk-nav-link">
              Beranda
            </a>
            <a href="#/login" className="lk-btn lk-btn-secondary lk-btn-sm" data-action="go-staff-login">
              Masuk Staff
            </a>
          </div>
        </div>
      </header>

      <main style={{ flex: 1, paddingBlock: 'var(--space-10) var(--space-16)' }}>
        <div className="lk-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {/* INTRO + LOOKUP CARD */}
          <section aria-labelledby="lacak-heading" data-node-id="lacak.lookup-section">
            <div style={{ maxWidth: 'var(--container-narrow)', marginBottom: 'var(--space-6)' }}>
              <h1
                id="lacak-heading"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-4xl)',
                  fontWeight: 'var(--weight-semibold)',
                  lineHeight: 'var(--leading-tight)',
                  letterSpacing: 'var(--tracking-tight)',
                  margin: 'var(--space-0) var(--space-0) var(--space-3)',
                }}
              >
                Lacak status cucian &amp; tagihan Anda
              </h1>
              <p
                style={{
                  fontSize: 'var(--text-base)',
                  lineHeight: 'var(--leading-normal)',
                  color: 'var(--color-text-secondary)',
                  margin: 'var(--space-0)',
                }}
              >
                Masukkan kode pesanan atau nomor invoice bersama nomor HP yang digunakan saat menitipkan cucian di Outlet Melati.
              </p>
            </div>

            <div
              data-node-id="lacak.lookup-card"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-6)',
                boxShadow: '0 8px 24px color-mix(in srgb, var(--color-ink) 5%, transparent)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-5)',
              }}
            >
              <form onSubmit={handleSearch} className="lk-form-grid" data-node-id="lacak.form">
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <label
                    htmlFor={codeFieldId}
                    style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}
                  >
                    Kode Pesanan atau Nomor Invoice
                  </label>
                  <input
                    id={codeFieldId}
                    type="text"
                    className="lk-input"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    placeholder="LDY-240612-001 atau INV-240612-001"
                    required
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  <label
                    htmlFor={phoneFieldId}
                    style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}
                  >
                    Nomor HP Terdaftar
                  </label>
                  <input
                    id={phoneFieldId}
                    type="tel"
                    className="lk-input"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="0812-3456-7890"
                    required
                  />
                </div>

                <button type="submit" className="lk-btn lk-btn-primary" data-action="submit-track-order">
                  <iconify-icon icon="lucide:search" aria-hidden="true"></iconify-icon>
                  <span>Cek Status</span>
                </button>
              </form>

              <div
                data-node-id="lacak.demo-presets"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  paddingTop: 'var(--space-4)',
                  borderTop: '1px solid var(--color-border)',
                }}
              >
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginRight: 'var(--space-1)' }}>
                  Uji contoh data:
                </span>
                <button
                  type="button"
                  className="lk-chip"
                  aria-pressed={submitted.code.toUpperCase() === 'LDY-240612-001'}
                  data-action="preset-ready-order"
                  onClick={() => handleQuickDemo('LDY-240612-001', '0812-3456-7890')}
                >
                  LDY-240612-001 • Siap Diambil
                </button>
                <button
                  type="button"
                  className="lk-chip"
                  aria-pressed={submitted.code.toUpperCase() === 'LDY-240612-002'}
                  data-action="preset-washing-order"
                  onClick={() => handleQuickDemo('LDY-240612-002', '0813-9876-5432')}
                >
                  LDY-240612-002 • Sedang Dicuci (Lunas)
                </button>
                <button
                  type="button"
                  className="lk-chip"
                  aria-pressed={submitted.code.toUpperCase() === 'INV-240610-014'}
                  data-action="preset-done-invoice"
                  onClick={() => handleQuickDemo('INV-240610-014', '0811-7788-9900')}
                >
                  INV-240610-014 • Sudah Diambil
                </button>
                <button
                  type="button"
                  className="lk-chip"
                  aria-pressed={submitted.code.toUpperCase() === 'LDY-999999-000'}
                  data-action="preset-not-found"
                  onClick={() => handleQuickDemo('LDY-999999-000', '0812-0000-0000')}
                >
                  Uji Tidak Ditemukan
                </button>
              </div>
            </div>
          </section>

          {/* RESULT AREA */}
          {!submitted.hasSearched ? (
            <section
              data-node-id="lacak.empty-state"
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-8)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--space-3)',
              }}
            >
              <iconify-icon
                icon="lucide:ticket"
                aria-hidden="true"
                style={{ fontSize: 'var(--text-3xl)', color: 'var(--color-primary)' }}
              ></iconify-icon>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-xl)',
                  fontWeight: 'var(--weight-semibold)',
                  margin: 'var(--space-0)',
                }}
              >
                Siap mengecek cucian Anda
              </h2>
              <p
                style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-text-secondary)',
                  maxWidth: '48ch',
                  lineHeight: 'var(--leading-normal)',
                  margin: 'var(--space-0)',
                }}
              >
                Kode pesanan tercantum pada nota cetak atau pesan dari staff outlet, misalnya LDY-240612-001.
              </p>
            </section>
          ) : !matchedOrder ? (
            <section
              role="alert"
              data-node-id="lacak.not-found"
              style={{
                backgroundColor: 'var(--color-surface-elevated)',
                border: '1px solid var(--color-danger)',
                borderRadius: 'var(--radius-lg)',
                padding: 'var(--space-8)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: 'var(--space-4)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <div
                  style={{
                    width: 'var(--space-10)',
                    height: 'var(--space-10)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-danger-soft)',
                    color: 'var(--color-danger-text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <iconify-icon icon="lucide:search-x" aria-hidden="true" style={{ fontSize: 'var(--text-xl)' }}></iconify-icon>
                </div>
                <div>
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-xl)',
                      fontWeight: 'var(--weight-semibold)',
                      margin: 'var(--space-0)',
                      color: 'var(--color-text)',
                    }}
                  >
                    Pesanan tidak ditemukan
                  </h2>
                  <p style={{ margin: 'var(--space-1) var(--space-0) var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                    Pastikan kode pesanan atau nomor invoice dan nomor HP sama persis dengan yang dicatat oleh staff outlet.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
                <button
                  type="button"
                  className="lk-btn lk-btn-primary lk-btn-sm"
                  data-action="recover-demo-order"
                  onClick={() => handleQuickDemo('LDY-240612-001', '0812-3456-7890')}
                >
                  Lihat Contoh Pesanan
                </button>
                <button
                  type="button"
                  className="lk-btn lk-btn-secondary lk-btn-sm"
                  data-action="clear-track-form"
                  onClick={handleReset}
                >
                  Bersihkan Form
                </button>
              </div>
            </section>
          ) : (
            <section className="lk-result-grid" aria-live="polite" data-node-id="lacak.result">
              {/* LEFT COLUMN: STATUS, TIMELINE, ITEMS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
                {/* STATUS BANNER CARD */}
                <div
                  data-node-id="lacak.status-card"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-6)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-5)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: 'var(--space-3)',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                        <span
                          className="lk-tabular"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-base)',
                            fontWeight: 'var(--weight-semibold)',
                            color: 'var(--color-text)',
                          }}
                        >
                          {matchedOrder.orderCode}
                        </span>
                        <span
                          className="lk-tabular"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-xs)',
                            color: 'var(--color-text-muted)',
                          }}
                        >
                          • {matchedOrder.invoiceNumber}
                        </span>
                      </div>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                        Atas nama {matchedOrder.customerFirstName} • Masuk {matchedOrder.intakeDate}
                      </span>
                    </div>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        padding: 'var(--space-2) var(--space-4)',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: isReadyOrDone ? 'var(--color-success-soft)' : 'var(--color-primary-soft)',
                        color: isReadyOrDone ? 'var(--color-success-text)' : 'var(--color-primary-text)',
                        fontSize: 'var(--text-sm)',
                        fontWeight: 'var(--weight-semibold)',
                      }}
                    >
                      <iconify-icon icon={activeStage.icon} aria-hidden="true"></iconify-icon>
                      <span>{activeStage.label}</span>
                    </span>
                  </div>

                  {/* MESSAGE CALLOUT */}
                  <div
                    style={{
                      backgroundColor: isReadyOrDone ? 'var(--color-success-soft)' : 'var(--color-primary-soft)',
                      borderRadius: 'var(--radius-md)',
                      padding: 'var(--space-4)',
                      color: isReadyOrDone ? 'var(--color-success-text)' : 'var(--color-primary-text)',
                      fontSize: 'var(--text-sm)',
                      lineHeight: 'var(--leading-normal)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 'var(--space-3)',
                    }}
                  >
                    <iconify-icon
                      icon={isReadyOrDone ? 'lucide:check-circle-2' : 'lucide:info'}
                      aria-hidden="true"
                      style={{ fontSize: 'var(--text-lg)', flexShrink: 0, marginTop: 'var(--space-1)' }}
                    ></iconify-icon>
                    <span>{matchedOrder.statusMessage}</span>
                  </div>

                  {/* 5-STAGE VISUAL TRACK */}
                  <div data-node-id="lacak.progress-track">
                    <div
                      style={{
                        fontSize: 'var(--text-xs)',
                        fontWeight: 'var(--weight-semibold)',
                        color: 'var(--color-text-muted)',
                        textTransform: 'uppercase',
                        letterSpacing: 'var(--tracking-wide)',
                        marginBottom: 'var(--space-3)',
                      }}
                    >
                      Tahap Pengerjaan ({matchedOrder.statusIndex + 1} dari 5)
                    </div>
                    <div className="lk-stage-grid">
                      {STATUS_STAGES.map((stage, idx) => {
                        const reached = idx <= matchedOrder.statusIndex;
                        const current = idx === matchedOrder.statusIndex;
                        const log = matchedOrder.timeline.find((t) => t.stageIndex === idx);
                        return (
                          <div
                            key={stage.id}
                            style={{
                              backgroundColor: current
                                ? 'var(--color-primary-soft)'
                                : reached
                                  ? 'var(--color-bg)'
                                  : 'var(--color-surface)',
                              border: current
                                ? '1px solid var(--color-primary)'
                                : '1px solid var(--color-border)',
                              borderRadius: 'var(--radius-sm)',
                              padding: 'var(--space-3)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 'var(--space-1)',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-1)' }}>
                              <iconify-icon
                                icon={reached ? 'lucide:check-circle-2' : stage.icon}
                                aria-hidden="true"
                                style={{
                                  color: reached ? 'var(--color-primary)' : 'var(--color-text-muted)',
                                  fontSize: 'var(--text-base)',
                                }}
                              ></iconify-icon>
                              <span
                                className="lk-tabular"
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: 'var(--text-xs)',
                                  color: 'var(--color-text-muted)',
                                }}
                              >
                                0{idx + 1}
                              </span>
                            </div>
                            <span
                              style={{
                                fontSize: 'var(--text-xs)',
                                fontWeight: reached ? 'var(--weight-semibold)' : 'var(--weight-medium)',
                                color: reached ? 'var(--color-text)' : 'var(--color-text-muted)',
                              }}
                            >
                              {stage.short}
                            </span>
                            <span
                              className="lk-tabular"
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: 'var(--text-xs)',
                                color: 'var(--color-text-muted)',
                              }}
                            >
                              {log ? log.time : 'Menunggu'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* ITEMIZED BREAKDOWN */}
                <div
                  data-node-id="lacak.items-card"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-6)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-4)',
                  }}
                >
                  <h2
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-xl)',
                      fontWeight: 'var(--weight-semibold)',
                      margin: 'var(--space-0)',
                    }}
                  >
                    Rincian Cucian
                  </h2>

                  <div style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid var(--color-border)' }}>
                    {matchedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 'var(--space-4)',
                          paddingBlock: 'var(--space-4)',
                          borderBottom: '1px solid var(--color-border)',
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                            {item.serviceName}
                          </span>
                          <span className="lk-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {item.qtyLabel} × {formatRupiah(item.unitPrice)}
                          </span>
                        </div>
                        <span
                          className="lk-tabular"
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'var(--text-sm)',
                            fontWeight: 'var(--weight-semibold)',
                            color: 'var(--color-text)',
                          }}
                        >
                          {formatRupiah(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {matchedOrder.note ? (
                    <div
                      style={{
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: 'var(--radius-sm)',
                        padding: 'var(--space-3) var(--space-4)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        fontSize: 'var(--text-xs)',
                        color: 'var(--color-text-secondary)',
                      }}
                    >
                      <iconify-icon icon="lucide:sticky-note" aria-hidden="true" style={{ color: 'var(--color-primary)' }}></iconify-icon>
                      <span>Catatan cucian: {matchedOrder.note}</span>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* RIGHT COLUMN: BILLING SUMMARY & OUTLET PICKUP INFO */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <div
                  data-node-id="lacak.billing-card"
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-6)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-5)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-secondary)' }}>
                      Total Tagihan
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 'var(--space-1)',
                        padding: 'var(--space-1) var(--space-3)',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: matchedOrder.paymentStatus === 'lunas' ? 'var(--color-success-soft)' : 'var(--color-accent-soft)',
                        color: matchedOrder.paymentStatus === 'lunas' ? 'var(--color-success-text)' : 'var(--color-accent-text)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: 'var(--weight-semibold)',
                      }}
                    >
                      <iconify-icon
                        icon={matchedOrder.paymentStatus === 'lunas' ? 'lucide:badge-check' : 'lucide:clock-3'}
                        aria-hidden="true"
                      ></iconify-icon>
                      {matchedOrder.paymentStatus === 'lunas'
                        ? `Lunas • ${matchedOrder.paymentMethod}`
                        : 'Belum Lunas'}
                    </span>
                  </div>

                  <div
                    className="lk-tabular"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'var(--text-3xl)',
                      fontWeight: 'var(--weight-semibold)',
                      color: 'var(--color-text)',
                      lineHeight: 'var(--leading-tight)',
                    }}
                  >
                    {formatRupiah(matchedOrder.totalAmount)}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-2)',
                      paddingTop: 'var(--space-4)',
                      borderTop: '1px solid var(--color-border)',
                      fontSize: 'var(--text-sm)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                      <span style={{ color: 'var(--color-text-muted)' }}>Estimasi selesai</span>
                      <span className="lk-tabular" style={{ fontWeight: 'var(--weight-semibold)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                        {matchedOrder.estimatedDone}
                      </span>
                    </div>
                    {matchedOrder.paidAt ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                        <span style={{ color: 'var(--color-text-muted)' }}>Waktu pelunasan</span>
                        <span className="lk-tabular" style={{ fontWeight: 'var(--weight-semibold)', fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                          {matchedOrder.paidAt}
                        </span>
                      </div>
                    ) : (
                      <p style={{ margin: 'var(--space-2) var(--space-0) var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-normal)' }}>
                        Pembayaran dilakukan langsung di tempat (tunai atau transfer) saat mengambil cucian.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    className="lk-btn lk-btn-secondary"
                    style={{ width: '100%' }}
                    data-action="copy-order-code"
                    onClick={handleCopyCode}
                  >
                    <iconify-icon icon={copiedCode ? 'lucide:check' : 'lucide:copy'} aria-hidden="true"></iconify-icon>
                    <span>{copiedCode ? 'Kode Pesanan Tersalin' : 'Salin Kode Pesanan'}</span>
                  </button>
                </div>

                {/* OUTLET INFO CARD */}
                <div
                  data-node-id="lacak.outlet-card"
                  style={{
                    backgroundColor: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-lg)',
                    padding: 'var(--space-5)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-3)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <iconify-icon icon="lucide:store" aria-hidden="true" style={{ color: 'var(--color-primary)' }}></iconify-icon>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
                      Ruang Cuci — Outlet Melati
                    </span>
                  </div>
                  <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-normal)' }}>
                    Jl. Melati Indah No. 14, Kemang Selatan • Buka setiap hari pukul 07:30 – 20:30 WIB.
                  </p>
                  <div
                    className="lk-tabular"
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-text)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-2)',
                    }}
                  >
                    <iconify-icon icon="lucide:phone" aria-hidden="true" style={{ color: 'var(--color-primary)' }}></iconify-icon>
                    <span>0811-2233-4455 (WhatsApp / Telepon)</span>
                  </div>
                </div>

                <p
                  style={{
                    margin: 'var(--space-0)',
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    lineHeight: 'var(--leading-normal)',
                  }}
                >
                  Halaman ini hanya menampilkan status pesanan secara baca-saja. Untuk mengubah catatan cucian, silakan hubungi staff outlet.
                </p>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
