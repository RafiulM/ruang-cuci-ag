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

.cb-tabular {
  font-variant-numeric: tabular-nums;
}

.cb-back-link {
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

.cb-back-link:hover {
  color: var(--color-primary-text);
}

.cb-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr);
  gap: var(--space-6);
  align-items: start;
}

.cb-summary-sticky {
  position: sticky;
  top: var(--space-6);
}

.cb-card {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.cb-tab-group {
  display: inline-flex;
  padding: var(--space-1);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  gap: var(--space-1);
}

.cb-tab-btn {
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-xs);
  border: 1px solid color-mix(in srgb, var(--color-surface) 0%, transparent);
  background-color: color-mix(in srgb, var(--color-surface) 0%, transparent);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}

.cb-tab-btn[aria-selected="true"] {
  background-color: var(--color-surface-elevated);
  color: var(--color-primary-text);
  border-color: var(--color-border);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--color-ink) 6%, transparent);
}

.cb-customer-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.cb-customer-btn {
  text-align: left;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  transition: border-color 150ms ease, background-color 150ms ease;
}

.cb-customer-btn:hover {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.cb-customer-btn[aria-pressed="true"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
}

.cb-service-chip {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}

.cb-service-chip:hover {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

.cb-note-chip {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}

.cb-note-chip:hover {
  border-color: var(--color-primary);
  color: var(--color-primary-text);
  background-color: var(--color-primary-soft);
}

.cb-input,
.cb-select,
.cb-textarea {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
  transition: border-color 150ms ease;
}

.cb-input:focus,
.cb-select:focus,
.cb-textarea:focus {
  border-color: var(--color-primary);
}

.cb-qty-btn {
  width: var(--space-8);
  height: var(--space-8);
  border-radius: var(--radius-xs);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.cb-qty-btn:hover:not(:disabled) {
  background-color: var(--color-primary-soft);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.cb-qty-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.cb-remove-btn {
  width: var(--space-8);
  height: var(--space-8);
  border-radius: var(--radius-xs);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg);
  color: var(--color-text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
}

.cb-remove-btn:hover {
  background-color: var(--color-danger-soft);
  color: var(--color-danger-text);
  border-color: var(--color-danger);
}

.cb-btn {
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
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.cb-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.cb-btn-primary:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.cb-btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cb-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.cb-btn-secondary:hover {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.cb-pay-choice {
  flex: 1;
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}

.cb-pay-choice[aria-pressed="true"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

.cb-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.cb-item-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto auto;
  gap: var(--space-3);
  align-items: center;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--color-bg);
  border: 1px solid var(--color-border);
}

.cb-dialog {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-0);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  width: min(500px, calc(100vw - var(--space-8)));
  box-shadow: 0 24px 48px color-mix(in srgb, var(--color-ink) 22%, transparent);
}

.cb-dialog::backdrop {
  background-color: color-mix(in srgb, var(--color-ink) 52%, transparent);
  backdrop-filter: blur(2px);
}

.cb-back-link:focus-visible,
.cb-tab-btn:focus-visible,
.cb-customer-btn:focus-visible,
.cb-service-chip:focus-visible,
.cb-note-chip:focus-visible,
.cb-input:focus-visible,
.cb-select:focus-visible,
.cb-textarea:focus-visible,
.cb-qty-btn:focus-visible,
.cb-remove-btn:focus-visible,
.cb-btn:focus-visible,
.cb-pay-choice:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@media (max-width: 1080px) {
  .cb-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .cb-summary-sticky {
    position: static;
  }
}

@media (max-width: 680px) {
  .cb-customer-grid,
  .cb-two-col {
    grid-template-columns: minmax(0, 1fr);
  }

  .cb-item-row {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cb-back-link,
  .cb-tab-btn,
  .cb-customer-btn,
  .cb-service-chip,
  .cb-note-chip,
  .cb-input,
  .cb-select,
  .cb-textarea,
  .cb-qty-btn,
  .cb-remove-btn,
  .cb-btn,
  .cb-pay-choice {
    transition: none;
  }
}
`;

const INITIAL_CUSTOMERS = [
  { id: 'cust-1', name: 'Sari Wulandari', phone: '0812-3456-7890', address: 'Jl. Kemang Utara No. 8', notes: 'Pewangi lembut, lipat rapi' },
  { id: 'cust-2', name: 'Budi Santoso', phone: '0813-9876-5432', address: 'Komplek Melati Blok B-3', notes: 'Jangan pakai pewangi' },
  { id: 'cust-3', name: 'Rina Kusuma', phone: '0857-2233-4411', address: 'Jl. Bangka II No. 21', notes: 'Periksa noda sebelum cuci' },
  { id: 'cust-4', name: 'Agus Pratama', phone: '0818-4455-6677', address: 'Kost Melati Kamar 12', notes: '' },
];

const SERVICES = [
  { id: 'svc-cks', name: 'Cuci Kering Setrika', unit: 'kg', price: 8000, estimatedDays: 2, step: 0.5, defaultQty: 3.5 },
  { id: 'svc-express', name: 'Cuci Setrika Express', unit: 'kg', price: 12000, estimatedDays: 1, step: 0.5, defaultQty: 2.0 },
  { id: 'svc-lipat', name: 'Cuci Lipat Reguler', unit: 'kg', price: 6000, estimatedDays: 2, step: 0.5, defaultQty: 4.0 },
  { id: 'svc-bedcover', name: 'Bed Cover Besar', unit: 'pcs', price: 25000, estimatedDays: 3, step: 1, defaultQty: 1 },
  { id: 'svc-sepatu', name: 'Cuci Sepatu Kanvas', unit: 'pcs', price: 30000, estimatedDays: 3, step: 1, defaultQty: 1 },
];

const NOTE_PRESETS = [
  'Jangan pakai pewangi',
  'Pisahkan baju putih',
  'Lipat rapi',
  'Cek noda kerah',
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

function formatQty(qty, unit) {
  if (unit === 'pcs') return `${Math.round(qty)} pcs`;
  return `${Number(qty).toFixed(1).replace('.', ',')} kg`;
}

function addDaysLabel(days) {
  const dayNum = 12 + days;
  return `2026-06-${String(dayNum).padStart(2, '0')}`;
}

function formatDisplayDate(isoDate, timeStr) {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]} Jun 2026, ${timeStr}`;
}

export default function Page() {
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [customerMode, setCustomerMode] = useState('existing');
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(INITIAL_CUSTOMERS[0].id);

  // New customer inline form
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newPrefNote, setNewPrefNote] = useState('');
  const [customerFormError, setCustomerFormError] = useState('');

  // Order items
  const [items, setItems] = useState([
    { rowId: 'row-1', serviceId: 'svc-cks', qty: 3.5 },
  ]);

  // Estimate, notes, payment
  const [estDate, setEstDate] = useState('2026-06-14');
  const [estTime, setEstTime] = useState('17:00');
  const [orderNotes, setOrderNotes] = useState('Pewangi lembut, lipat rapi');
  const [initialPayment, setInitialPayment] = useState('belum_lunas');
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [orderSequence, setOrderSequence] = useState(7);
  const [submitError, setSubmitError] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const dialogRef = useRef(null);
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
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    );
  }, [customers, customerSearch]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) || null,
    [customers, selectedCustomerId]
  );

  const enrichedItems = useMemo(() => {
    return items.map((row) => {
      const svc = SERVICES.find((s) => s.id === row.serviceId) || SERVICES[0];
      const safeQty = Number.isFinite(row.qty) && row.qty > 0 ? row.qty : svc.step;
      return {
        ...row,
        service: svc,
        subtotal: Math.round(safeQty * svc.price),
      };
    });
  }, [items]);

  const grandTotal = useMemo(
    () => enrichedItems.reduce((sum, item) => sum + item.subtotal, 0),
    [enrichedItems]
  );

  const maxEstDays = useMemo(() => {
    if (enrichedItems.length === 0) return 2;
    return Math.max(...enrichedItems.map((i) => i.service.estimatedDays));
  }, [enrichedItems]);

  const nextOrderCode = `LDY-240612-${String(orderSequence).padStart(3, '0')}`;
  const nextInvoiceNumber = `INV-240612-${String(orderSequence).padStart(3, '0')}`;

  function handleSelectCustomer(cust) {
    setSelectedCustomerId(cust.id);
    if (cust.notes) {
      setOrderNotes(cust.notes);
    }
    setSubmitError('');
  }

  function handleSaveNewCustomer() {
    if (!newName.trim() || newPhone.replace(/[^0-9]/g, '').length < 9) {
      setCustomerFormError('Nama pelanggan dan nomor HP (minimal 9 digit) wajib diisi.');
      return;
    }
    const created = {
      id: `cust-${Date.now()}`,
      name: newName.trim(),
      phone: newPhone.trim(),
      address: newAddress.trim(),
      notes: newPrefNote.trim(),
    };
    setCustomers((prev) => [created, ...prev]);
    setSelectedCustomerId(created.id);
    if (created.notes) {
      setOrderNotes(created.notes);
    }
    setNewName('');
    setNewPhone('');
    setNewAddress('');
    setNewPrefNote('');
    setCustomerFormError('');
    setCustomerMode('existing');
  }

  function handleAddServiceItem(svc) {
    setSubmitError('');
    const existing = items.find((i) => i.serviceId === svc.id);
    if (existing) {
      setItems((prev) =>
        prev.map((i) =>
          i.serviceId === svc.id
            ? { ...i, qty: Number((i.qty + svc.step).toFixed(1)) }
            : i
        )
      );
      return;
    }
    const nextItems = [
      ...items,
      { rowId: `row-${Date.now()}-${svc.id}`, serviceId: svc.id, qty: svc.defaultQty },
    ];
    setItems(nextItems);
    const nextMaxDays = Math.max(
      ...nextItems.map((row) => (SERVICES.find((s) => s.id === row.serviceId) || svc).estimatedDays)
    );
    setEstDate(addDaysLabel(nextMaxDays));
  }

  function handleStepQty(rowId, delta, step) {
    setItems((prev) =>
      prev.map((row) => {
        if (row.rowId !== rowId) return row;
        const next = Number((row.qty + delta).toFixed(1));
        return { ...row, qty: Math.max(step, Math.min(99, next)) };
      })
    );
  }

  function handleQtyChange(rowId, rawVal) {
    const parsed = parseFloat(rawVal);
    setItems((prev) =>
      prev.map((row) =>
        row.rowId === rowId
          ? { ...row, qty: Number.isFinite(parsed) && parsed > 0 ? parsed : 0.5 }
          : row
      )
    );
  }

  function handleRemoveItem(rowId) {
    setItems((prev) => prev.filter((r) => r.rowId !== rowId));
  }

  function handleAppendNote(preset) {
    setOrderNotes((prev) => {
      if (prev.toLowerCase().includes(preset.toLowerCase())) return prev;
      return prev.trim() ? `${prev.trim()}, ${preset}` : preset;
    });
  }

  function handleSaveOrder(event) {
    event.preventDefault();
    if (!selectedCustomer) {
      setSubmitError('Pilih pelanggan lama atau simpan pelanggan baru terlebih dahulu.');
      return;
    }
    if (enrichedItems.length === 0) {
      setSubmitError('Tambahkan minimal satu layanan cucian.');
      return;
    }
    setSubmitError('');
    setCopiedMsg(false);
    setCreatedOrder({
      orderCode: nextOrderCode,
      invoiceNumber: nextInvoiceNumber,
      customer: selectedCustomer,
      items: enrichedItems,
      total: grandTotal,
      estimatedLabel: formatDisplayDate(estDate, estTime),
      paymentStatus: initialPayment,
      paymentMethod: initialPayment === 'lunas' ? paymentMethod : null,
      notes: orderNotes.trim(),
    });
  }

  function handleStartNextOrder() {
    setCreatedOrder(null);
    setOrderSequence((prev) => prev + 1);
    setItems([{ rowId: `row-${Date.now()}`, serviceId: 'svc-cks', qty: 3.0 }]);
    setEstDate('2026-06-14');
    setOrderNotes('');
    setInitialPayment('belum_lunas');
  }

  function handleCopyCustomerInfo() {
    if (!createdOrder) return;
    const msg = `Halo ${createdOrder.customer.name}, cucian Anda tercatat di Ruang Cuci dengan kode ${createdOrder.orderCode} (Total ${formatRupiah(createdOrder.total)}, estimasi selesai ${createdOrder.estimatedLabel}). Cek status di /lacak.`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(msg).catch(() => {});
    }
    setCopiedMsg(true);
  }

  return (
    <div data-node-id="cucian-baru.root">
      <div style={{ marginBottom: 'var(--space-6)' }} data-node-id="cucian-baru.header">
        <a href="#/dashboard" className="cb-back-link" data-action="back-to-dashboard">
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
          Catat Cucian Baru
        </h1>
        <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          Pilih pelanggan, tambahkan layanan beserta berat/jumlah, lalu simpan untuk menerbitkan kode pesanan dan invoice otomatis.
        </p>
      </div>

      <form onSubmit={handleSaveOrder} className="cb-grid" noValidate data-node-id="cucian-baru.form">
        {/* LEFT COLUMN: 3-STEP FORM */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {submitError ? (
            <div
              role="alert"
              style={{
                backgroundColor: 'var(--color-danger-soft)',
                border: '1px solid var(--color-danger)',
                color: 'var(--color-danger-text)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--text-sm)',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
              }}
            >
              <iconify-icon icon="lucide:alert-circle" aria-hidden="true"></iconify-icon>
              <span>{submitError}</span>
            </div>
          ) : null}

          {/* STEP 1: CUSTOMER */}
          <section className="cb-card" aria-labelledby="step-customer-heading" data-node-id="cucian-baru.step-customer">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                <span
                  className="cb-tabular"
                  style={{
                    paddingInline: 'var(--space-2)',
                    paddingBlock: 'var(--space-1)',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--color-primary-soft)',
                    color: 'var(--color-primary-text)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-semibold)',
                  }}
                >
                  01
                </span>
                <h2
                  id="step-customer-heading"
                  style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
                >
                  Data Pelanggan
                </h2>
              </div>

              <div className="cb-tab-group" role="tablist" aria-label="Mode pilih pelanggan">
                <button
                  type="button"
                  role="tab"
                  className="cb-tab-btn"
                  aria-selected={customerMode === 'existing'}
                  data-action="tab-existing-customer"
                  onClick={() => setCustomerMode('existing')}
                >
                  Pelanggan Lama
                </button>
                <button
                  type="button"
                  role="tab"
                  className="cb-tab-btn"
                  aria-selected={customerMode === 'new'}
                  data-action="tab-new-customer"
                  onClick={() => setCustomerMode('new')}
                >
                  + Pelanggan Baru
                </button>
              </div>
            </div>

            {customerMode === 'existing' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div>
                  <label htmlFor={custSearchId} style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden' }}>
                    Cari pelanggan lama
                  </label>
                  <input
                    id={custSearchId}
                    type="search"
                    className="cb-input"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Cari nama atau nomor HP pelanggan…"
                  />
                </div>

                <div className="cb-customer-grid">
                  {filteredCustomers.map((cust) => {
                    const isSelected = cust.id === selectedCustomerId;
                    return (
                      <button
                        key={cust.id}
                        type="button"
                        className="cb-customer-btn"
                        aria-pressed={isSelected}
                        data-action={`select-customer-${cust.id}`}
                        onClick={() => handleSelectCustomer(cust)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
                          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
                            {cust.name}
                          </span>
                          {isSelected ? (
                            <iconify-icon icon="lucide:check-circle-2" aria-hidden="true" style={{ color: 'var(--color-primary)' }}></iconify-icon>
                          ) : null}
                        </div>
                        <span className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                          {cust.phone}
                        </span>
                        {cust.notes ? (
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-accent-text)' }}>
                            Catatan: {cust.notes}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }} data-node-id="cucian-baru.new-customer-form">
                {customerFormError ? (
                  <div
                    role="alert"
                    style={{
                      backgroundColor: 'var(--color-danger-soft)',
                      color: 'var(--color-danger-text)',
                      border: '1px solid var(--color-danger)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 'var(--space-2) var(--space-3)',
                      fontSize: 'var(--text-xs)',
                    }}
                  >
                    {customerFormError}
                  </div>
                ) : null}

                <div className="cb-two-col">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <label htmlFor={newNameId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                      Nama Lengkap *
                    </label>
                    <input
                      id={newNameId}
                      type="text"
                      className="cb-input"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Contoh: Nadia Rahma"
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <label htmlFor={newPhoneId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                      Nomor HP (untuk Lacak Pesanan) *
                    </label>
                    <input
                      id={newPhoneId}
                      type="tel"
                      className="cb-input"
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="0812-xxxx-xxxx"
                    />
                  </div>
                </div>

                <div className="cb-two-col">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <label htmlFor={newAddrId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                      Alamat (Opsional)
                    </label>
                    <input
                      id={newAddrId}
                      type="text"
                      className="cb-input"
                      value={newAddress}
                      onChange={(e) => setNewAddress(e.target.value)}
                      placeholder="Jalan / nomor rumah / kost"
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <label htmlFor={newNoteId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                      Preferensi Cucian (Opsional)
                    </label>
                    <input
                      id={newNoteId}
                      type="text"
                      className="cb-input"
                      value={newPrefNote}
                      onChange={(e) => setNewPrefNote(e.target.value)}
                      placeholder="Mis. Jangan pakai pewangi"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="cb-btn cb-btn-primary"
                    data-action="save-inline-customer"
                    onClick={handleSaveNewCustomer}
                  >
                    <iconify-icon icon="lucide:user-plus" aria-hidden="true"></iconify-icon>
                    <span>Simpan &amp; Pilih Pelanggan</span>
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* STEP 2: SERVICES & WEIGHT */}
          <section className="cb-card" aria-labelledby="step-service-heading" data-node-id="cucian-baru.step-services">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <span
                className="cb-tabular"
                style={{
                  paddingInline: 'var(--space-2)',
                  paddingBlock: 'var(--space-1)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary-text)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-semibold)',
                }}
              >
                02
              </span>
              <div>
                <h2
                  id="step-service-heading"
                  style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
                >
                  Pilih Layanan &amp; Timbangan
                </h2>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                Klik layanan untuk menambah baris pesanan:
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {SERVICES.map((svc) => (
                  <button
                    key={svc.id}
                    type="button"
                    className="cb-service-chip"
                    data-action={`add-service-${svc.id}`}
                    onClick={() => handleAddServiceItem(svc)}
                  >
                    <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
                    <span>{svc.name}</span>
                    <span className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)' }}>
                      {formatRupiah(svc.price)}/{svc.unit}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {enrichedItems.length === 0 ? (
              <div
                style={{
                  backgroundColor: 'var(--color-surface)',
                  border: '1px dashed var(--color-border-strong)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-6)',
                  textAlign: 'center',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-text-muted)',
                }}
              >
                Belum ada layanan dipilih. Klik salah satu layanan di atas untuk mulai menghitung.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {enrichedItems.map((item) => (
                  <div key={item.rowId} className="cb-item-row" data-node-id={`cucian-baru.item-${item.serviceId}`}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', minWidth: 'var(--space-0)' }}>
                      <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
                        {item.service.name}
                      </span>
                      <span className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                        {formatRupiah(item.service.price)} / {item.service.unit} • Estimasi {item.service.estimatedDays} hari
                      </span>
                    </div>

                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <button
                        type="button"
                        className="cb-qty-btn"
                        aria-label={`Kurangi ${item.service.name}`}
                        disabled={item.qty <= item.service.step}
                        onClick={() => handleStepQty(item.rowId, -item.service.step, item.service.step)}
                      >
                        <iconify-icon icon="lucide:minus" aria-hidden="true"></iconify-icon>
                      </button>
                      <input
                        type="number"
                        step={item.service.step}
                        min={item.service.step}
                        aria-label={`Jumlah ${item.service.unit} untuk ${item.service.name}`}
                        className="cb-input cb-tabular"
                        style={{ width: 'var(--space-16)', textAlign: 'center', fontFamily: 'var(--font-mono)', padding: 'var(--space-1) var(--space-2)' }}
                        value={item.qty}
                        onChange={(e) => handleQtyChange(item.rowId, e.target.value)}
                      />
                      <button
                        type="button"
                        className="cb-qty-btn"
                        aria-label={`Tambah ${item.service.name}`}
                        onClick={() => handleStepQty(item.rowId, item.service.step, item.service.step)}
                      >
                        <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
                      </button>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', minWidth: 'var(--space-6)' }}>
                        {item.service.unit}
                      </span>
                    </div>

                    <span
                      className="cb-tabular"
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--text-sm)',
                        fontWeight: 'var(--weight-semibold)',
                        minWidth: 'var(--space-24)',
                        textAlign: 'right',
                      }}
                    >
                      {formatRupiah(item.subtotal)}
                    </span>

                    <button
                      type="button"
                      className="cb-remove-btn"
                      aria-label={`Hapus ${item.service.name}`}
                      onClick={() => handleRemoveItem(item.rowId)}
                    >
                      <iconify-icon icon="lucide:trash-2" aria-hidden="true"></iconify-icon>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* STEP 3: ESTIMATE, NOTES & INITIAL PAYMENT */}
          <section className="cb-card" aria-labelledby="step-schedule-heading" data-node-id="cucian-baru.step-details">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <span
                className="cb-tabular"
                style={{
                  paddingInline: 'var(--space-2)',
                  paddingBlock: 'var(--space-1)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--color-primary-soft)',
                  color: 'var(--color-primary-text)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-semibold)',
                }}
              >
                03
              </span>
              <h2
                id="step-schedule-heading"
                style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
              >
                Estimasi Selesai &amp; Pembayaran
              </h2>
            </div>

            <div className="cb-two-col">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label htmlFor={estDateId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                  Tanggal Estimasi Selesai (Rekomendasi {maxEstDays} hari)
                </label>
                <input
                  id={estDateId}
                  type="date"
                  className="cb-input cb-tabular"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  value={estDate}
                  onChange={(e) => setEstDate(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <label htmlFor={estTimeId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                  Jam Siap Diambil
                </label>
                <select
                  id={estTimeId}
                  className="cb-select cb-tabular"
                  style={{ fontFamily: 'var(--font-mono)' }}
                  value={estTime}
                  onChange={(e) => setEstTime(e.target.value)}
                >
                  <option value="10:00">10:00 WIB</option>
                  <option value="14:00">14:00 WIB</option>
                  <option value="17:00">17:00 WIB</option>
                  <option value="19:30">19:30 WIB</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <label htmlFor={orderNotesId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                Catatan Cucian (Opsional)
              </label>
              <textarea
                id={orderNotesId}
                rows={2}
                className="cb-textarea"
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Mis. Jangan pakai pewangi, pisahkan pakaian warna putih…"
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {NOTE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    className="cb-note-chip"
                    onClick={() => handleAppendNote(preset)}
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', paddingTop: 'var(--space-3)', borderTop: '1px solid var(--color-border)' }}>
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                Status Pembayaran Saat Titip
              </span>
              <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="cb-pay-choice"
                  aria-pressed={initialPayment === 'belum_lunas'}
                  data-action="payment-later"
                  onClick={() => setInitialPayment('belum_lunas')}
                >
                  <iconify-icon icon="lucide:clock-3" aria-hidden="true"></iconify-icon>
                  <span>Bayar Nanti (Belum Lunas)</span>
                </button>
                <button
                  type="button"
                  className="cb-pay-choice"
                  aria-pressed={initialPayment === 'lunas'}
                  data-action="payment-now"
                  onClick={() => setInitialPayment('lunas')}
                >
                  <iconify-icon icon="lucide:badge-check" aria-hidden="true"></iconify-icon>
                  <span>Langsung Lunas di Tempat</span>
                </button>
              </div>

              {initialPayment === 'lunas' ? (
                <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                  <button
                    type="button"
                    className="cb-pay-choice"
                    aria-pressed={paymentMethod === 'Tunai'}
                    onClick={() => setPaymentMethod('Tunai')}
                  >
                    <iconify-icon icon="lucide:banknote" aria-hidden="true"></iconify-icon>
                    <span>Tunai</span>
                  </button>
                  <button
                    type="button"
                    className="cb-pay-choice"
                    aria-pressed={paymentMethod === 'Transfer'}
                    onClick={() => setPaymentMethod('Transfer')}
                  >
                    <iconify-icon icon="lucide:landmark" aria-hidden="true"></iconify-icon>
                    <span>Transfer</span>
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: LIVE INVOICE & ORDER SUMMARY */}
        <aside className="cb-summary-sticky" aria-label="Ringkasan pesanan dan preview invoice" data-node-id="cucian-baru.summary">
          <div
            style={{
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-primary)',
              borderRadius: 'var(--radius-lg)',
              padding: 'var(--space-6)',
              boxShadow: '0 10px 28px color-mix(in srgb, var(--color-primary) 10%, transparent)',
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-5)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3)', paddingBottom: 'var(--space-4)', borderBottom: '1px dashed var(--color-border-strong)' }}>
              <div>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>
                  Preview Nota Otomatis
                </div>
                <div className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)', marginTop: 'var(--space-1)' }}>
                  {nextOrderCode}
                </div>
                <div className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  {nextInvoiceNumber}
                </div>
              </div>
              <span
                style={{
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-semibold)',
                  padding: 'var(--space-1) var(--space-3)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--color-surface-subtle)',
                  color: 'var(--color-text)',
                }}
              >
                Status: Diterima
              </span>
            </div>

            {/* CUSTOMER SNAPSHOT */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Pelanggan</span>
              {selectedCustomer ? (
                <>
                  <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
                    {selectedCustomer.name}
                  </span>
                  <span className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                    {selectedCustomer.phone}
                  </span>
                </>
              ) : (
                <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-danger-text)' }}>
                  Belum memilih pelanggan
                </span>
              )}
            </div>

            {/* LINE ITEMS */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', paddingBlock: 'var(--space-4)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
              {enrichedItems.map((item) => (
                <div key={item.rowId} style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-3)', fontSize: 'var(--text-sm)' }}>
                  <div>
                    <div style={{ fontWeight: 'var(--weight-medium)' }}>{item.service.name}</div>
                    <div className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {formatQty(item.qty, item.service.unit)} × {formatRupiah(item.service.price)}
                    </div>
                  </div>
                  <span className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>
                    {formatRupiah(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            {/* TOTAL & META */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-secondary)' }}>
                  Total Tagihan
                </span>
                <span className="cb-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                  {formatRupiah(grandTotal)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                <span>Estimasi selesai</span>
                <span className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                  {formatDisplayDate(estDate, estTime)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                <span>Pembayaran</span>
                <span
                  style={{
                    padding: 'var(--space-1) var(--space-2)',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: initialPayment === 'lunas' ? 'var(--color-success-soft)' : 'var(--color-accent-soft)',
                    color: initialPayment === 'lunas' ? 'var(--color-success-text)' : 'var(--color-accent-text)',
                    fontWeight: 'var(--weight-semibold)',
                  }}
                >
                  {initialPayment === 'lunas' ? `Lunas • ${paymentMethod}` : 'Belum Lunas'}
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="cb-btn cb-btn-primary"
              style={{ width: '100%' }}
              disabled={enrichedItems.length === 0}
              data-action="submit-new-order"
            >
              <iconify-icon icon="lucide:check-circle-2" aria-hidden="true"></iconify-icon>
              <span>Simpan &amp; Terbitkan Invoice</span>
            </button>
          </div>
        </aside>
      </form>

      {/* ORDER CREATED SUCCESS DIALOG */}
      <dialog
        ref={dialogRef}
        className="cb-dialog"
        aria-labelledby="order-created-title"
        data-node-id="cucian-baru.success-dialog"
        onClose={() => setCreatedOrder(null)}
        onCancel={(e) => {
          e.preventDefault();
          setCreatedOrder(null);
        }}
      >
        {createdOrder ? (
          <div style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <div
                style={{
                  width: 'var(--space-10)',
                  height: 'var(--space-10)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--color-success-soft)',
                  color: 'var(--color-success-text)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <iconify-icon icon="lucide:check" aria-hidden="true" style={{ fontSize: 'var(--text-xl)' }}></iconify-icon>
              </div>
              <div>
                <h2
                  id="order-created-title"
                  style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
                >
                  Cucian berhasil dicatat
                </h2>
                <p style={{ margin: 'var(--space-1) var(--space-0) var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                  Pesanan masuk antrean dengan status Diterima.
                </p>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Kode Pesanan</span>
                <strong className="cb-tabular" style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-primary-text)' }}>
                  {createdOrder.orderCode}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Nomor Invoice</span>
                <span className="cb-tabular" style={{ fontFamily: 'var(--font-mono)' }}>{createdOrder.invoiceNumber}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Pelanggan</span>
                <span style={{ fontWeight: 'var(--weight-semibold)' }}>{createdOrder.customer.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Total Tagihan</span>
                <strong className="cb-tabular" style={{ fontFamily: 'var(--font-mono)' }}>
                  {formatRupiah(createdOrder.total)}
                </strong>
              </div>
            </div>

            <button
              type="button"
              className="cb-btn cb-btn-secondary"
              style={{ width: '100%' }}
              data-action="copy-whatsapp-info"
              onClick={handleCopyCustomerInfo}
            >
              <iconify-icon icon={copiedMsg ? 'lucide:check' : 'lucide:copy'} aria-hidden="true"></iconify-icon>
              <span>{copiedMsg ? 'Pesan Pelanggan Tersalin' : 'Salin Info Kode Pesanan untuk Pelanggan'}</span>
            </button>

            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
              <button
                type="button"
                className="cb-btn cb-btn-secondary"
                data-action="create-another-order"
                onClick={handleStartNextOrder}
              >
                Catat Cucian Lain
              </button>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <a href="#/pesanan" className="cb-btn cb-btn-primary" data-action="view-created-invoice">
                  Lihat Invoice
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
