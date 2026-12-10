import { useState, useId } from 'react';

export const css = `
:scope {
  box-sizing: border-box;
}

:scope *,
:scope *::before,
:scope *::after {
  box-sizing: border-box;
}

.pg-tabular {
  font-variant-numeric: tabular-nums;
}

.pg-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.9fr);
  gap: var(--space-6);
  align-items: start;
}

.pg-card {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.pg-input,
.pg-textarea {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  transition: border-color 150ms ease, background-color 150ms ease;
}

.pg-input:focus,
.pg-textarea:focus {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.pg-btn {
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
  cursor: pointer;
  border: 1px solid var(--color-border-strong);
  white-space: nowrap;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.pg-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.pg-btn-primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.pg-btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.pg-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.pg-btn-secondary:hover {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.pg-preview-sticky {
  position: sticky;
  top: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.pg-input:focus-visible,
.pg-textarea:focus-visible,
.pg-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@media (max-width: 1040px) {
  .pg-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .pg-preview-sticky {
    position: static;
  }
}

@media (prefers-reduced-motion: reduce) {
  .pg-input,
  .pg-textarea,
  .pg-btn {
    transition: none;
  }
}
`;

const DEFAULT_OUTLET = {
  name: 'Ruang Cuci — Outlet Melati',
  address: 'Jl. Melati Indah No. 14, Kemang Selatan, Jakarta Selatan',
  phone: '0811-2233-4455',
  invoiceFooter:
    'Terima kasih telah mencuci di Ruang Cuci. Klaim cucian maksimal 2×24 jam setelah pengambilan.',
};

function MiniBrandMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--color-primary)" />
      <path d="M9 11.5C11.5 9.8 14 9.8 16 11.5C18 13.2 20.5 13.2 23 11.5" stroke="var(--color-text-inverse)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M9 16.5C11.5 14.8 14 14.8 16 16.5C18 18.2 20.5 18.2 23 16.5" stroke="var(--color-text-inverse)" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M11.5 21.5H20.5" stroke="var(--color-primary-inverse)" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export default function Page() {
  const [saved, setSaved] = useState(DEFAULT_OUTLET);
  const [name, setName] = useState(DEFAULT_OUTLET.name);
  const [address, setAddress] = useState(DEFAULT_OUTLET.address);
  const [phone, setPhone] = useState(DEFAULT_OUTLET.phone);
  const [invoiceFooter, setInvoiceFooter] = useState(DEFAULT_OUTLET.invoiceFooter);
  const [errorMsg, setErrorMsg] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState('12 Jun 2026, 08:00');

  const nameId = useId();
  const addressId = useId();
  const phoneId = useId();
  const footerId = useId();

  const isDirty =
    name !== saved.name ||
    address !== saved.address ||
    phone !== saved.phone ||
    invoiceFooter !== saved.invoiceFooter;

  function handleSave(event) {
    event.preventDefault();
    if (!name.trim() || !address.trim() || !phone.trim()) {
      setErrorMsg('Nama outlet, alamat, dan nomor telepon wajib diisi agar tampil lengkap pada invoice.');
      setSaveMessage('');
      return;
    }
    const nextData = {
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      invoiceFooter: invoiceFooter.trim(),
    };
    setSaved(nextData);
    setErrorMsg('');
    setLastSavedAt('12 Jun 2026, Baru saja');
    setSaveMessage('Identitas outlet disimpan. Seluruh invoice baru akan memakai informasi ini.');
  }

  function handleRestoreDefault() {
    setName(DEFAULT_OUTLET.name);
    setAddress(DEFAULT_OUTLET.address);
    setPhone(DEFAULT_OUTLET.phone);
    setInvoiceFooter(DEFAULT_OUTLET.invoiceFooter);
    setErrorMsg('');
    setSaveMessage('');
  }

  return (
    <div data-node-id="pengaturan.root">
      <div style={{ marginBottom: 'var(--space-6)' }} data-node-id="pengaturan.header">
        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-3xl)',
            fontWeight: 'var(--weight-semibold)',
            lineHeight: 'var(--leading-tight)',
            letterSpacing: 'var(--tracking-tight)',
            margin: 'var(--space-0) var(--space-0) var(--space-1)',
          }}
        >
          Pengaturan Outlet
        </h1>
        <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          Atur identitas outlet dan catatan kaki yang otomatis dicetak pada invoice dan halaman lacak pelanggan.
        </p>
      </div>

      {saveMessage ? (
        <div
          role="status"
          data-node-id="pengaturan.save-banner"
          style={{
            backgroundColor: 'var(--color-success-soft)',
            border: '1px solid var(--color-success)',
            color: 'var(--color-success-text)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3) var(--space-4)',
            marginBottom: 'var(--space-5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-3)',
            fontSize: 'var(--text-sm)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <iconify-icon icon="lucide:check-circle-2" aria-hidden="true"></iconify-icon>
            <span>{saveMessage}</span>
          </div>
          <button
            type="button"
            className="pg-btn pg-btn-secondary"
            style={{ padding: 'var(--space-1) var(--space-3)', fontSize: 'var(--text-xs)' }}
            onClick={() => setSaveMessage('')}
          >
            Tutup
          </button>
        </div>
      ) : null}

      <div className="pg-grid">
        {/* LEFT COLUMN: OUTLET SETTINGS FORM */}
        <form onSubmit={handleSave} className="pg-card" noValidate data-node-id="pengaturan.form">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
              Identitas Outlet
            </h2>
            {isDirty ? (
              <span
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-semibold)',
                  padding: 'var(--space-1) var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--color-accent-soft)',
                  color: 'var(--color-accent-text)',
                }}
              >
                Perubahan belum disimpan
              </span>
            ) : (
              <span className="pg-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                Tersimpan: {lastSavedAt}
              </span>
            )}
          </div>

          {errorMsg ? (
            <div
              role="alert"
              style={{
                backgroundColor: 'var(--color-danger-soft)',
                border: '1px solid var(--color-danger)',
                color: 'var(--color-danger-text)',
                borderRadius: 'var(--radius-sm)',
                padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--text-sm)',
              }}
            >
              {errorMsg}
            </div>
          ) : null}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <label htmlFor={nameId} style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
              Nama Outlet *
            </label>
            <input
              id={nameId}
              type="text"
              className="pg-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Ruang Cuci — Outlet Melati"
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <label htmlFor={addressId} style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
              Alamat Outlet *
            </label>
            <textarea
              id={addressId}
              rows={2}
              className="pg-textarea"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Alamat lengkap outlet untuk pelanggan mengambil cucian"
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <label htmlFor={phoneId} style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
              Nomor Telepon / WhatsApp Outlet *
            </label>
            <input
              id={phoneId}
              type="tel"
              className="pg-input pg-tabular"
              style={{ fontFamily: 'var(--font-mono)' }}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0811-xxxx-xxxx"
              required
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <label htmlFor={footerId} style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
              Catatan Kaki Invoice
            </label>
            <textarea
              id={footerId}
              rows={3}
              className="pg-textarea"
              value={invoiceFooter}
              onChange={(e) => setInvoiceFooter(e.target.value)}
              placeholder="Pesan terima kasih, jam buka, atau ketentuan klaim cucian"
            />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              Ditampilkan di bagian bawah setiap invoice cetak dan pratinjau nota.
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 'var(--space-3)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--color-border)' }}>
            <button
              type="button"
              className="pg-btn pg-btn-secondary"
              data-action="restore-default-outlet"
              onClick={handleRestoreDefault}
            >
              Kembalikan Awal
            </button>
            <button
              type="submit"
              className="pg-btn pg-btn-primary"
              disabled={!isDirty}
              data-action="save-outlet-settings"
            >
              <iconify-icon icon="lucide:save" aria-hidden="true"></iconify-icon>
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>

        {/* RIGHT COLUMN: LIVE INVOICE PREVIEW + STAFF ACCOUNT */}
        <aside className="pg-preview-sticky" aria-label="Pratinjau langsung pada invoice" data-node-id="pengaturan.preview">
          <div className="pg-card" style={{ borderColor: 'var(--color-border-strong)' }}>
            <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>
              Pratinjau Langsung di Invoice
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-bg)',
                border: '1px dashed var(--color-border-strong)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-5)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)', paddingBottom: 'var(--space-3)', borderBottom: '1px dashed var(--color-border-strong)' }}>
                <MiniBrandMark />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)' }}>
                    {name.trim() || 'Nama Outlet'}
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)', lineHeight: 'var(--leading-normal)' }}>
                    {address.trim() || 'Alamat outlet belum diisi'}
                  </div>
                  <div className="pg-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                    Telp: {phone.trim() || '-'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                <span>Cuci Kering Setrika • 3,5 kg</span>
                <strong className="pg-tabular" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>
                  Rp 28.000
                </strong>
              </div>

              <div
                style={{
                  paddingTop: 'var(--space-3)',
                  borderTop: '1px dashed var(--color-border-strong)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-text-muted)',
                  textAlign: 'center',
                  lineHeight: 'var(--leading-normal)',
                }}
              >
                {invoiceFooter.trim() || 'Catatan kaki invoice kosong'}
              </div>
            </div>
          </div>

          <div
            data-node-id="pengaturan.staff-info"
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
              <iconify-icon icon="lucide:shield-check" aria-hidden="true" style={{ color: 'var(--color-primary)' }}></iconify-icon>
              <strong style={{ fontSize: 'var(--text-sm)' }}>Akun Staff Aktif</strong>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
              <span>Nama: <strong style={{ color: 'var(--color-text)' }}>Dina Kartika</strong></span>
              <span>Email: <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>dina@ruangcuci.id</span></span>
              <span>Peran: <strong style={{ color: 'var(--color-primary-text)' }}>Staff Outlet (1 Outlet)</strong></span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
