import { useState, useMemo, useRef, useEffect, useId } from 'react';

export const css = `
:scope {
  box-sizing: border-box;
}

:scope *,
:scope *::before,
:scope *::after {
  box-sizing: border-box;
}

.ps-tabular {
  font-variant-numeric: tabular-nums;
}

.ps-back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  color: var(--color-text-secondary);
  text-decoration: none;
  margin-bottom: var(--space-2);
  border-radius: var(--radius-xs);
  transition: color 150ms ease;
}

.ps-back-link:hover {
  color: var(--color-primary-text);
}

.ps-switcher {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-bottom: var(--space-6);
}

.ps-switch-btn {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-elevated);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}

.ps-switch-btn:hover {
  border-color: var(--color-primary);
  color: var(--color-text);
}

.ps-switch-btn[aria-pressed="true"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
  font-weight: var(--weight-semibold);
}

.ps-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.95fr);
  gap: var(--space-6);
  align-items: start;
}

.ps-card {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.ps-stage-row {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: var(--space-2);
}

.ps-stage-btn {
  text-align: left;
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}

.ps-stage-btn:hover:not(:disabled) {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.ps-stage-btn[data-state="current"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

.ps-stage-btn[data-state="done"] {
  border-color: color-mix(in srgb, var(--color-success) 45%, transparent);
  background-color: var(--color-success-soft);
  color: var(--color-success-text);
}

.ps-stage-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ps-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-snug);
  text-decoration: none;
  cursor: pointer;
  border: 1px solid var(--color-border-strong);
  white-space: nowrap;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.ps-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.ps-btn-primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.ps-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.ps-btn-secondary:hover:not(:disabled) {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.ps-btn-danger {
  background-color: var(--color-danger-soft);
  border-color: var(--color-danger);
  color: var(--color-danger-text);
}

.ps-btn-danger:hover:not(:disabled) {
  background-color: var(--color-danger);
  color: var(--color-text-inverse);
}

.ps-btn-sm {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
}

.ps-method-btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}

.ps-method-btn[aria-pressed="true"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

.ps-input {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  transition: border-color 150ms ease, background-color 150ms ease;
}

.ps-input:focus {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.ps-invoice-sticky {
  position: sticky;
  top: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.ps-dialog {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-0);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  width: min(440px, calc(100vw - var(--space-8)));
  box-shadow: 0 24px 48px color-mix(in srgb, var(--color-ink) 22%, transparent);
}

.ps-dialog::backdrop {
  background-color: color-mix(in srgb, var(--color-ink) 52%, transparent);
  backdrop-filter: blur(2px);
}

.ps-back-link:focus-visible,
.ps-switch-btn:focus-visible,
.ps-stage-btn:focus-visible,
.ps-btn:focus-visible,
.ps-method-btn:focus-visible,
.ps-input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@media (max-width: 1100px) {
  .ps-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .ps-invoice-sticky {
    position: static;
  }
}

@media (max-width: 720px) {
  .ps-stage-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ps-back-link,
  .ps-switch-btn,
  .ps-stage-btn,
  .ps-btn,
  .ps-method-btn,
  .ps-input {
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

const INITIAL_ORDER_DETAILS = [
  {
    id: 'ord-1',
    orderCode: 'LDY-240612-001',
    invoiceNumber: 'INV-240612-001',
    customerName: 'Sari Wulandari',
    phone: '0812-3456-7890',
    address: 'Jl. Kemang Utara No. 8',
    statusIndex: 3,
    isCancelled: false,
    intakeDate: '10 Jun 2026, 09:15',
    estimatedDone: '12 Jun 2026, 17:00',
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    paidAt: null,
    note: 'Pewangi lembut, lipat rapi',
    items: [
      { id: 'it-1', serviceName: 'Cuci Kering Setrika', qtyLabel: '3,5 kg', unitPrice: 8000, subtotal: 28000 },
    ],
    totalAmount: 28000,
    history: [
      { id: 'h-1', statusLabel: 'Siap Diambil', time: '12 Jun 2026, 14:20', staff: 'Dina Kartika', note: 'Disimpan rapi di rak B-04' },
      { id: 'h-2', statusLabel: 'Dikeringkan / Disetrika', time: '12 Jun 2026, 10:15', staff: 'Dina Kartika', note: 'Setrika uap & lipat' },
      { id: 'h-3', statusLabel: 'Dicuci', time: '11 Jun 2026, 08:30', staff: 'Dina Kartika', note: 'Masuk mesin #2 (pewangi lembut)' },
      { id: 'h-4', statusLabel: 'Diterima', time: '10 Jun 2026, 09:15', staff: 'Dina Kartika', note: 'Pesanan masuk di kasir' },
    ],
  },
  {
    id: 'ord-2',
    orderCode: 'LDY-240612-002',
    invoiceNumber: 'INV-240612-002',
    customerName: 'Budi Santoso',
    phone: '0813-9876-5432',
    address: 'Komplek Melati Blok B-3',
    statusIndex: 1,
    isCancelled: false,
    intakeDate: '12 Jun 2026, 08:40',
    estimatedDone: '13 Jun 2026, 10:00',
    paymentStatus: 'lunas',
    paymentMethod: 'Transfer',
    paidAt: '12 Jun 2026, 08:42',
    note: 'Jangan pakai pewangi',
    items: [
      { id: 'it-2', serviceName: 'Cuci Setrika Express', qtyLabel: '2,0 kg', unitPrice: 12000, subtotal: 24000 },
    ],
    totalAmount: 24000,
    history: [
      { id: 'h-21', statusLabel: 'Dicuci', time: '12 Jun 2026, 11:05', staff: 'Dina Kartika', note: 'Dicuci terpisah tanpa pewangi' },
      { id: 'h-22', statusLabel: 'Diterima', time: '12 Jun 2026, 08:40', staff: 'Dina Kartika', note: 'Express 1 hari — lunas di muka via Transfer' },
    ],
  },
  {
    id: 'ord-3',
    orderCode: 'LDY-240612-003',
    invoiceNumber: 'INV-240612-003',
    customerName: 'Rina Kusuma',
    phone: '0857-2233-4411',
    address: 'Jl. Bangka II No. 21',
    statusIndex: 2,
    isCancelled: false,
    intakeDate: '11 Jun 2026, 10:20',
    estimatedDone: '13 Jun 2026, 16:00',
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    paidAt: null,
    note: 'Periksa noda di ujung selimut',
    items: [
      { id: 'it-3a', serviceName: 'Bed Cover Besar', qtyLabel: '1 pcs', unitPrice: 25000, subtotal: 25000 },
      { id: 'it-3b', serviceName: 'Cuci Lipat Reguler', qtyLabel: '2,5 kg', unitPrice: 6000, subtotal: 15000 },
    ],
    totalAmount: 40000,
    history: [
      { id: 'h-31', statusLabel: 'Dikeringkan / Disetrika', time: '12 Jun 2026, 13:10', staff: 'Dina Kartika', note: 'Noda bersih, lanjut pengeringan penuh' },
      { id: 'h-32', statusLabel: 'Dicuci', time: '11 Jun 2026, 15:00', staff: 'Dina Kartika', note: 'Rendam anti-noda terlebih dulu' },
      { id: 'h-33', statusLabel: 'Diterima', time: '11 Jun 2026, 10:20', staff: 'Dina Kartika', note: 'Pesanan masuk di kasir' },
    ],
  },
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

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
  const [orders, setOrders] = useState(INITIAL_ORDER_DETAILS);
  const [activeId, setActiveId] = useState(INITIAL_ORDER_DETAILS[0].id);
  const [statusNote, setStatusNote] = useState('');
  const [payMethod, setPayMethod] = useState('Tunai');
  const [toastMsg, setToastMsg] = useState('');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const cancelDialogRef = useRef(null);
  const statusNoteId = useId();
  const cancelReasonId = useId();

  const order = useMemo(
    () => orders.find((o) => o.id === activeId) || orders[0],
    [orders, activeId]
  );

  useEffect(() => {
    const dialog = cancelDialogRef.current;
    if (!dialog) return;
    if (cancelDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!cancelDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [cancelDialogOpen]);

  function handleSelectOrder(id) {
    setActiveId(id);
    setStatusNote('');
    setToastMsg('');
  }

  function handleSetStage(nextIndex) {
    if (order.isCancelled || nextIndex === order.statusIndex) return;
    const stage = STATUS_STAGES[nextIndex];
    const entry = {
      id: `h-${Date.now()}`,
      statusLabel: stage.label,
      time: '12 Jun 2026, Baru saja',
      staff: 'Dina Kartika',
      note: statusNote.trim() || `Status diubah ke ${stage.label}`,
    };
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? { ...o, statusIndex: nextIndex, history: [entry, ...o.history] }
          : o
      )
    );
    setStatusNote('');
    setToastMsg(`Status ${order.orderCode} diperbarui menjadi ${stage.label}.`);
  }

  function handleMarkPaid() {
    if (order.isCancelled) return;
    const entry = {
      id: `h-pay-${Date.now()}`,
      statusLabel: `Pelunasan (${payMethod})`,
      time: '12 Jun 2026, Baru saja',
      staff: 'Dina Kartika',
      note: `Pembayaran ${formatRupiah(order.totalAmount)} diterima via ${payMethod}`,
    };
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              paymentStatus: 'lunas',
              paymentMethod: payMethod,
              paidAt: '12 Jun 2026, Baru saja',
              history: [entry, ...o.history],
            }
          : o
      )
    );
    setToastMsg(`${order.invoiceNumber} ditandai Lunas (${payMethod}).`);
  }

  function handleRevertUnpaid() {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? { ...o, paymentStatus: 'belum_lunas', paymentMethod: null, paidAt: null }
          : o
      )
    );
    setToastMsg(`${order.invoiceNumber} dikembalikan ke Belum Lunas.`);
  }

  function handleConfirmCancel(event) {
    event.preventDefault();
    const entry = {
      id: `h-cancel-${Date.now()}`,
      statusLabel: 'Dibatalkan',
      time: '12 Jun 2026, Baru saja',
      staff: 'Dina Kartika',
      note: cancelReason.trim() || 'Pesanan dibatalkan oleh staff',
    };
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? { ...o, isCancelled: true, history: [entry, ...o.history] }
          : o
      )
    );
    setCancelReason('');
    setCancelDialogOpen(false);
    setToastMsg(`Pesanan ${order.orderCode} telah dibatalkan.`);
  }

  function handleCopyInvoiceText() {
    const text = `Ruang Cuci — Outlet Melati\nInvoice: ${order.invoiceNumber}\nKode Pesanan: ${order.orderCode}\nPelanggan: ${order.customerName}\nTotal: ${formatRupiah(order.totalAmount)} (${order.paymentStatus === 'lunas' ? 'LUNAS' : 'BELUM LUNAS'})\nCek status: /lacak`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setToastMsg('Ringkasan invoice & kode lacak disalin ke clipboard.');
  }

  function handlePrintPreview() {
    setToastMsg(`Mode cetak/PDF disiapkan untuk ${order.invoiceNumber} (simulasi prototipe).`);
  }

  const currentStage = STATUS_STAGES[order.statusIndex];
  const nextStage = !order.isCancelled && order.statusIndex < 4 ? STATUS_STAGES[order.statusIndex + 1] : null;
  const canCancel = !order.isCancelled && order.statusIndex <= 2;

  return (
    <div data-node-id="pesanan.root">
      {/* HEADER */}
      <div style={{ marginBottom: 'var(--space-5)' }} data-node-id="pesanan.header">
        <a href="#/dashboard" className="ps-back-link" data-action="back-to-dashboard">
          <iconify-icon icon="lucide:arrow-left" aria-hidden="true"></iconify-icon>
          <span>Kembali ke Dashboard</span>
        </a>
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
          Detail Pesanan &amp; Invoice
        </h1>
        <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          Perbarui tahap cucian, catat pelunasan di tempat, pantau riwayat status, dan cetak invoice resmi.
        </p>
      </div>

      {/* ORDER SWITCHER */}
      <div className="ps-switcher" role="group" aria-label="Pilih contoh pesanan" data-node-id="pesanan.switcher">
        {orders.map((item) => (
          <button
            key={item.id}
            type="button"
            className="ps-switch-btn"
            aria-pressed={item.id === order.id}
            data-action={`switch-order-${item.id}`}
            onClick={() => handleSelectOrder(item.id)}
          >
            <span className="ps-tabular" style={{ fontFamily: 'var(--font-mono)' }}>{item.orderCode}</span>
            <span>•</span>
            <span>{item.customerName}</span>
          </button>
        ))}
      </div>

      {/* FEEDBACK BANNER */}
      {toastMsg ? (
        <div
          role="status"
          data-node-id="pesanan.toast"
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
            <span>{toastMsg}</span>
          </div>
          <button
            type="button"
            className="ps-btn ps-btn-secondary ps-btn-sm"
            onClick={() => setToastMsg('')}
          >
            Tutup
          </button>
        </div>
      ) : null}

      <div className="ps-grid">
        {/* LEFT COLUMN: OPERATIONS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* ORDER SUMMARY & CUSTOMER */}
          <section className="ps-card" data-node-id="pesanan.identity">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
              <div>
                <div className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)' }}>
                  {order.orderCode}
                </div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                  Masuk {order.intakeDate} • Estimasi selesai {order.estimatedDone}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    padding: 'var(--space-1) var(--space-3)',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: order.isCancelled
                      ? 'var(--color-danger-soft)'
                      : order.statusIndex >= 3
                        ? 'var(--color-success-soft)'
                        : 'var(--color-primary-soft)',
                    color: order.isCancelled
                      ? 'var(--color-danger-text)'
                      : order.statusIndex >= 3
                        ? 'var(--color-success-text)'
                        : 'var(--color-primary-text)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-semibold)',
                  }}
                >
                  <iconify-icon icon={order.isCancelled ? 'lucide:x-circle' : currentStage.icon} aria-hidden="true"></iconify-icon>
                  <span>{order.isCancelled ? 'Dibatalkan' : currentStage.label}</span>
                </span>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    padding: 'var(--space-1) var(--space-3)',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: order.paymentStatus === 'lunas' ? 'var(--color-success-soft)' : 'var(--color-accent-soft)',
                    color: order.paymentStatus === 'lunas' ? 'var(--color-success-text)' : 'var(--color-accent-text)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-semibold)',
                  }}
                >
                  {order.paymentStatus === 'lunas' ? `Lunas • ${order.paymentMethod}` : 'Belum Lunas'}
                </span>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                gap: 'var(--space-4)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Pelanggan</span>
                <strong style={{ fontSize: 'var(--text-base)' }}>{order.customerName}</strong>
                <span className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  {order.phone}
                </span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{order.address}</span>
              </div>

              {order.note ? (
                <div
                  style={{
                    alignSelf: 'flex-start',
                    backgroundColor: 'var(--color-accent-soft)',
                    color: 'var(--color-accent-text)',
                    padding: 'var(--space-2) var(--space-3)',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-medium)',
                  }}
                >
                  Catatan: {order.note}
                </div>
              ) : null}
            </div>
          </section>

          {/* STATUS WORKFLOW CONTROL */}
          <section className="ps-card" aria-labelledby="status-control-heading" data-node-id="pesanan.status-control">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
              <h2
                id="status-control-heading"
                style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
              >
                Manajemen Status Cucian
              </h2>
              {canCancel ? (
                <button
                  type="button"
                  className="ps-btn ps-btn-danger ps-btn-sm"
                  data-action="open-cancel-dialog"
                  onClick={() => setCancelDialogOpen(true)}
                >
                  <iconify-icon icon="lucide:x-circle" aria-hidden="true"></iconify-icon>
                  <span>Batalkan Pesanan</span>
                </button>
              ) : null}
            </div>

            <div className="ps-stage-row" role="group" aria-label="Pilih tahap status">
              {STATUS_STAGES.map((stage, idx) => {
                const state = order.isCancelled
                  ? 'idle'
                  : idx < order.statusIndex
                    ? 'done'
                    : idx === order.statusIndex
                      ? 'current'
                      : 'idle';
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className="ps-stage-btn"
                    data-state={state}
                    disabled={order.isCancelled}
                    data-action={`set-stage-${stage.id}`}
                    onClick={() => handleSetStage(idx)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)' }}>
                        0{idx + 1}
                      </span>
                      <iconify-icon icon={state === 'done' ? 'lucide:check-circle-2' : stage.icon} aria-hidden="true"></iconify-icon>
                    </div>
                    <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                      {stage.short}
                    </span>
                  </button>
                );
              })}
            </div>

            {!order.isCancelled ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <label htmlFor={statusNoteId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-secondary)' }}>
                    Catatan perubahan status (opsional, tampil di riwayat)
                  </label>
                  <input
                    id={statusNoteId}
                    type="text"
                    className="ps-input"
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Mis. Sudah diletakkan di rak B-04, siap diambil"
                  />
                </div>

                {nextStage ? (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="ps-btn ps-btn-primary"
                      data-action="advance-next-stage"
                      onClick={() => handleSetStage(order.statusIndex + 1)}
                    >
                      <span>Lanjut ke {nextStage.label}</span>
                      <iconify-icon icon="lucide:arrow-right" aria-hidden="true"></iconify-icon>
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-success-text)', fontWeight: 'var(--weight-medium)' }}>
                    Cucian telah mencapai tahap akhir (Sudah Diambil).
                  </div>
                )}
              </div>
            ) : (
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-danger-text)' }}>
                Pesanan ini berstatus Dibatalkan dan tidak dapat dilanjutkan lagi.
              </div>
            )}
          </section>

          {/* PAYMENT RECORDING */}
          <section className="ps-card" aria-labelledby="payment-heading" data-node-id="pesanan.payment">
            <h2
              id="payment-heading"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
            >
              Catatan Pembayaran
            </h2>

            {order.paymentStatus === 'lunas' ? (
              <div
                style={{
                  backgroundColor: 'var(--color-success-soft)',
                  border: '1px solid var(--color-success)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-4)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 'var(--space-4)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                  <iconify-icon icon="lucide:badge-check" aria-hidden="true" style={{ color: 'var(--color-success-text)', fontSize: 'var(--text-2xl)', flexShrink: 0 }}></iconify-icon>
                  <div>
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-success-text)' }}>
                      Lunas • {order.paymentMethod} ({formatRupiah(order.totalAmount)})
                    </strong>
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
                      Diterima oleh Dina Kartika pada {order.paidAt}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="ps-btn ps-btn-secondary ps-btn-sm"
                  data-action="revert-unpaid"
                  onClick={handleRevertUnpaid}
                >
                  Batalkan Status Lunas
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-sm)', backgroundColor: 'var(--color-accent-soft)', color: 'var(--color-accent-text)' }}>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)' }}>Sisa tagihan belum dibayar</span>
                  <strong className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)' }}>
                    {formatRupiah(order.totalAmount)}
                  </strong>
                </div>

                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  <button
                    type="button"
                    className="ps-method-btn"
                    aria-pressed={payMethod === 'Tunai'}
                    onClick={() => setPayMethod('Tunai')}
                  >
                    <iconify-icon icon="lucide:banknote" aria-hidden="true"></iconify-icon>
                    <span>Tunai di Kasir</span>
                  </button>
                  <button
                    type="button"
                    className="ps-method-btn"
                    aria-pressed={payMethod === 'Transfer'}
                    onClick={() => setPayMethod('Transfer')}
                  >
                    <iconify-icon icon="lucide:landmark" aria-hidden="true"></iconify-icon>
                    <span>Transfer Manual</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="ps-btn ps-btn-primary"
                  disabled={order.isCancelled}
                  data-action="mark-invoice-paid"
                  onClick={handleMarkPaid}
                >
                  <iconify-icon icon="lucide:check-circle-2" aria-hidden="true"></iconify-icon>
                  <span>Tandai Lunas ({payMethod})</span>
                </button>
              </div>
            )}
          </section>

          {/* STATUS HISTORY TIMELINE */}
          <section className="ps-card" aria-labelledby="history-heading" data-node-id="pesanan.history">
            <h2
              id="history-heading"
              style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
            >
              Riwayat Perubahan Status
            </h2>

            <ol style={{ listStyle: 'none', margin: 'var(--space-0)', padding: 'var(--space-0)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {order.history.map((log, idx) => (
                <li
                  key={log.id}
                  style={{
                    display: 'flex',
                    gap: 'var(--space-3)',
                    paddingBottom: idx < order.history.length - 1 ? 'var(--space-4)' : 'var(--space-0)',
                    borderBottom: idx < order.history.length - 1 ? '1px solid var(--color-border)' : 'none',
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{
                      width: 'var(--space-3)',
                      height: 'var(--space-3)',
                      borderRadius: 'var(--radius-pill)',
                      backgroundColor: idx === 0 ? 'var(--color-primary)' : 'var(--color-border-strong)',
                      marginTop: 'var(--space-1)',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', minWidth: 'var(--space-0)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)' }}>{log.statusLabel}</strong>
                      <span className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                        {log.time}
                      </span>
                    </div>
                    <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                      {log.note}
                    </p>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      Oleh {log.staff}
                    </span>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* RIGHT COLUMN: OFFICIAL INVOICE PAPER PREVIEW */}
        <aside className="ps-invoice-sticky" aria-label="Pratinjau invoice resmi" data-node-id="pesanan.invoice-preview">
          <div
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border-strong)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-6)',
              boxShadow: '0 12px 32px color-mix(in srgb, var(--color-ink) 8%, transparent)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-5)',
            }}
          >
            {/* OUTLET HEADER */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3)', paddingBottom: 'var(--space-4)', borderBottom: '1px dashed var(--color-border-strong)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                <MiniBrandMark />
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)' }}>
                    Ruang Cuci — Outlet Melati
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
                    Jl. Melati Indah No. 14, Kemang Selatan
                  </div>
                  <div className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    Telp / WA: 0811-2233-4455
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>
                  Invoice
                </div>
                <div className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                  {order.invoiceNumber}
                </div>
              </div>
            </div>

            {/* BILL TO & META */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-4)', fontSize: 'var(--text-xs)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Ditagihkan kepada</span>
                <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)' }}>{order.customerName}</strong>
                <span className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-secondary)' }}>{order.phone}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', textAlign: 'right' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Kode Lacak</span>
                <strong className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-primary-text)' }}>
                  {order.orderCode}
                </strong>
                <span style={{ color: 'var(--color-text-secondary)' }}>Est. {order.estimatedDone}</span>
              </div>
            </div>

            {/* ITEMS */}
            <div style={{ borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', paddingBlock: 'var(--space-3)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {order.items.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
                  <div>
                    <div style={{ fontWeight: 'var(--weight-medium)' }}>{item.serviceName}</div>
                    <div className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {item.qtyLabel} × {formatRupiah(item.unitPrice)}
                    </div>
                  </div>
                  <span className="ps-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* GRAND TOTAL & STAMP */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Total Tagihan</div>
                <div className="ps-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)' }}>
                  {formatRupiah(order.totalAmount)}
                </div>
              </div>

              <div
                style={{
                  padding: 'var(--space-2) var(--space-4)',
                  borderRadius: 'var(--radius-sm)',
                  border: order.paymentStatus === 'lunas' ? '2px solid var(--color-success)' : '2px solid var(--color-accent)',
                  backgroundColor: order.paymentStatus === 'lunas' ? 'var(--color-success-soft)' : 'var(--color-accent-soft)',
                  color: order.paymentStatus === 'lunas' ? 'var(--color-success-text)' : 'var(--color-accent-text)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-bold)',
                  letterSpacing: 'var(--tracking-wide)',
                  textAlign: 'center',
                }}
              >
                {order.paymentStatus === 'lunas' ? `LUNAS (${order.paymentMethod})` : 'BELUM LUNAS'}
              </div>
            </div>

            {/* TRACKING BOX & FOOTER */}
            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                borderRadius: 'var(--radius-sm)',
                padding: 'var(--space-3)',
                fontSize: 'var(--text-xs)',
                color: 'var(--color-text-secondary)',
                lineHeight: 'var(--leading-normal)',
              }}
            >
              Pantau status cucian kapan saja tanpa login di halaman <strong>/lacak</strong> dengan memasukkan kode{' '}
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>{order.orderCode}</span> dan nomor HP terdaftar.
            </div>

            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textAlign: 'center', paddingTop: 'var(--space-2)', borderTop: '1px dashed var(--color-border)' }}>
              Terima kasih telah mencuci di Ruang Cuci. Klaim cucian maksimal 2×24 jam setelah pengambilan.
            </div>
          </div>

          {/* INVOICE ACTIONS */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--space-3)' }}>
            <button
              type="button"
              className="ps-btn ps-btn-primary"
              data-action="print-invoice"
              onClick={handlePrintPreview}
            >
              <iconify-icon icon="lucide:printer" aria-hidden="true"></iconify-icon>
              <span>Cetak / PDF</span>
            </button>
            <button
              type="button"
              className="ps-btn ps-btn-secondary"
              data-action="copy-invoice-summary"
              onClick={handleCopyInvoiceText}
            >
              <iconify-icon icon="lucide:share-2" aria-hidden="true"></iconify-icon>
              <span>Salin Info</span>
            </button>
          </div>
        </aside>
      </div>

      {/* CANCEL ORDER DIALOG */}
      <dialog
        ref={cancelDialogRef}
        className="ps-dialog"
        aria-labelledby="cancel-dialog-title"
        data-node-id="pesanan.cancel-dialog"
        onClose={() => setCancelDialogOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          setCancelDialogOpen(false);
        }}
      >
        <form onSubmit={handleConfirmCancel} style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h2 id="cancel-dialog-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
            Batalkan pesanan {order.orderCode}?
          </h2>
          <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-normal)' }}>
            Pesanan yang dibatalkan akan tercatat pada riwayat dan tidak lagi tampil di daftar cucian aktif.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <label htmlFor={cancelReasonId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
              Alasan pembatalan (opsional)
            </label>
            <input
              id={cancelReasonId}
              type="text"
              className="ps-input"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Mis. Pelanggan salah pilih layanan"
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)' }}>
            <button type="button" className="ps-btn ps-btn-secondary" onClick={() => setCancelDialogOpen(false)}>
              Kembali
            </button>
            <button type="submit" className="ps-btn ps-btn-danger" data-action="confirm-cancel-order">
              Ya, Batalkan
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
