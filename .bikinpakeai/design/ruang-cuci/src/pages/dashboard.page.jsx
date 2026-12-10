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

.db-tabular {
  font-variant-numeric: tabular-nums;
}

.db-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.db-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.db-kpi-card {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-4) var(--space-5);
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  cursor: pointer;
  font-family: var(--font-sans);
  transition: border-color 150ms ease, background-color 150ms ease, box-shadow 150ms ease;
}

.db-kpi-card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 4px 12px color-mix(in srgb, var(--color-ink) 6%, transparent);
}

.db-kpi-card[aria-pressed="true"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
}

.db-kpi-card:focus-visible,
.db-pill:focus-visible,
.db-input:focus-visible,
.db-select:focus-visible,
.db-btn:focus-visible,
.db-action-btn:focus-visible,
.db-method-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.db-btn {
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

.db-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.db-btn-primary:hover {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.db-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.db-btn-secondary:hover {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.db-btn-sm {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
}

.db-toolbar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-5);
  margin-bottom: var(--space-5);
}

.db-filter-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.db-pills {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.db-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border);
  background-color: var(--color-bg);
  color: var(--color-text-secondary);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.db-pill:hover {
  background-color: var(--color-surface);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.db-pill[aria-pressed="true"] {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  font-weight: var(--weight-semibold);
}

.db-search-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 200px;
  gap: var(--space-3);
  align-items: center;
}

.db-input,
.db-select {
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

.db-input:focus,
.db-select:focus {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.db-table-wrap {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.db-table {
  width: 100%;
  border-collapse: collapse;
}

.db-table th {
  text-align: left;
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: var(--tracking-wide);
  padding: var(--space-3) var(--space-4);
  background-color: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  white-space: nowrap;
}

.db-table td {
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border);
  vertical-align: top;
}

.db-table tbody tr:last-child td {
  border-bottom: none;
}

.db-table tbody tr {
  transition: background-color 140ms ease;
}

.db-table tbody tr:hover {
  background-color: color-mix(in srgb, var(--color-surface) 55%, transparent);
}

.db-mobile-cards {
  display: none;
  flex-direction: column;
  gap: var(--space-3);
}

.db-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 150ms ease, color 150ms ease;
}

.db-action-btn:hover {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.db-pay-btn {
  border-color: var(--color-accent);
  background-color: var(--color-accent-soft);
  color: var(--color-accent-text);
}

.db-pay-btn:hover {
  background-color: var(--color-accent);
  color: var(--color-text-inverse);
}

.db-link-btn {
  border-color: var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text-secondary);
  text-decoration: none;
}

.db-link-btn:hover {
  background-color: var(--color-surface);
  color: var(--color-text);
  border-color: var(--color-text-secondary);
}

.db-dialog {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-0);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  width: min(460px, calc(100vw - var(--space-8)));
  box-shadow: 0 20px 48px color-mix(in srgb, var(--color-ink) 22%, transparent);
}

.db-dialog::backdrop {
  background-color: color-mix(in srgb, var(--color-ink) 52%, transparent);
  backdrop-filter: blur(2px);
}

.db-method-btn {
  flex: 1;
  display: flex;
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

.db-method-btn[aria-pressed="true"] {
  border-color: var(--color-primary);
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

@media (max-width: 1120px) {
  .db-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 920px) {
  .db-table-wrap {
    display: none;
  }

  .db-mobile-cards {
    display: flex;
  }
}

@media (max-width: 640px) {
  .db-kpi-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .db-search-row {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .db-kpi-card,
  .db-btn,
  .db-pill,
  .db-input,
  .db-select,
  .db-action-btn,
  .db-method-btn,
  .db-table tbody tr {
    transition: none;
  }
}
`;

const STATUS_STAGES = [
  { id: 'diterima', label: 'Diterima', nextLabel: 'Mulai Cuci', icon: 'lucide:inbox' },
  { id: 'dicuci', label: 'Dicuci', nextLabel: 'Ke Setrika', icon: 'lucide:waves' },
  { id: 'dikeringkan', label: 'Disetrika', nextLabel: 'Siap Diambil', icon: 'lucide:wind' },
  { id: 'siap_diambil', label: 'Siap Diambil', nextLabel: 'Sudah Diambil', icon: 'lucide:package-check' },
  { id: 'sudah_diambil', label: 'Sudah Diambil', nextLabel: null, icon: 'lucide:check-circle-2' },
];

const INITIAL_ORDERS = [
  {
    id: 'ord-1',
    orderCode: 'LDY-240612-001',
    invoiceNumber: 'INV-240612-001',
    customerName: 'Sari Wulandari',
    phone: '0812-3456-7890',
    serviceName: 'Cuci Kering Setrika',
    qtyLabel: '3,5 kg',
    weightKg: 3.5,
    totalAmount: 28000,
    statusIndex: 3,
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    intakeToday: false,
    intakeLabel: '10 Jun, 09:15',
    estimatedDone: 'Hari ini, 17:00',
    isDueToday: true,
    note: 'Pewangi lembut, lipat rapi',
    lastUpdated: '12 Jun, 14:20 • Dina',
  },
  {
    id: 'ord-2',
    orderCode: 'LDY-240612-002',
    invoiceNumber: 'INV-240612-002',
    customerName: 'Budi Santoso',
    phone: '0813-9876-5432',
    serviceName: 'Cuci Setrika Express',
    qtyLabel: '2,0 kg',
    weightKg: 2.0,
    totalAmount: 24000,
    statusIndex: 1,
    paymentStatus: 'lunas',
    paymentMethod: 'Transfer',
    intakeToday: true,
    intakeLabel: '12 Jun, 08:40',
    estimatedDone: '13 Jun, 10:00',
    isDueToday: false,
    note: 'Jangan pakai pewangi',
    lastUpdated: '12 Jun, 11:05 • Dina',
  },
  {
    id: 'ord-3',
    orderCode: 'LDY-240612-003',
    invoiceNumber: 'INV-240612-003',
    customerName: 'Rina Kusuma',
    phone: '0857-2233-4411',
    serviceName: 'Bed Cover Besar',
    qtyLabel: '1 pcs',
    weightKg: 0,
    totalAmount: 25000,
    statusIndex: 2,
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    intakeToday: false,
    intakeLabel: '11 Jun, 10:20',
    estimatedDone: '13 Jun, 16:00',
    isDueToday: false,
    note: 'Periksa noda di ujung selimut',
    lastUpdated: '12 Jun, 13:10 • Dina',
  },
  {
    id: 'ord-4',
    orderCode: 'LDY-240612-004',
    invoiceNumber: 'INV-240612-004',
    customerName: 'Agus Pratama',
    phone: '0818-4455-6677',
    serviceName: 'Cuci Kering Setrika',
    qtyLabel: '4,5 kg',
    weightKg: 4.5,
    totalAmount: 36000,
    statusIndex: 3,
    paymentStatus: 'lunas',
    paymentMethod: 'Tunai',
    intakeToday: false,
    intakeLabel: '10 Jun, 16:05',
    estimatedDone: 'Hari ini, 17:00',
    isDueToday: true,
    note: '',
    lastUpdated: '12 Jun, 13:55 • Dina',
  },
  {
    id: 'ord-5',
    orderCode: 'LDY-240612-005',
    invoiceNumber: 'INV-240612-005',
    customerName: 'Maya Putri',
    phone: '0821-8899-1122',
    serviceName: 'Cuci Lipat Reguler',
    qtyLabel: '5,5 kg',
    weightKg: 5.5,
    totalAmount: 33000,
    statusIndex: 0,
    paymentStatus: 'belum_lunas',
    paymentMethod: null,
    intakeToday: true,
    intakeLabel: '12 Jun, 13:45',
    estimatedDone: '14 Jun, 17:00',
    isDueToday: false,
    note: 'Pisahkan baju putih',
    lastUpdated: '12 Jun, 13:45 • Dina',
  },
  {
    id: 'ord-6',
    orderCode: 'LDY-240612-006',
    invoiceNumber: 'INV-240612-006',
    customerName: 'Dimas Saputra',
    phone: '0852-6677-8899',
    serviceName: 'Cuci Setrika Express',
    qtyLabel: '1,5 kg',
    weightKg: 1.5,
    totalAmount: 18000,
    statusIndex: 1,
    paymentStatus: 'lunas',
    paymentMethod: 'Transfer',
    intakeToday: true,
    intakeLabel: '12 Jun, 14:05',
    estimatedDone: '13 Jun, 14:00',
    isDueToday: false,
    note: 'Kemeja kerja digantung',
    lastUpdated: '12 Jun, 14:30 • Dina',
  },
  {
    id: 'ord-7',
    orderCode: 'LDY-240610-014',
    invoiceNumber: 'INV-240610-014',
    customerName: 'Hendra Wijaya',
    phone: '0811-7788-9900',
    serviceName: 'Cuci Kering Setrika + Bed Cover',
    qtyLabel: '4,0 kg + 1 pcs',
    weightKg: 4.0,
    totalAmount: 57000,
    statusIndex: 4,
    paymentStatus: 'lunas',
    paymentMethod: 'Tunai',
    intakeToday: false,
    intakeLabel: '08 Jun, 15:20',
    estimatedDone: '10 Jun, 17:00',
    isDueToday: false,
    note: 'Pisahkan kemeja kerja',
    lastUpdated: '10 Jun, 18:10 • Dina',
  },
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

function StatusBadge({ statusIndex }) {
  const stage = STATUS_STAGES[statusIndex] || STATUS_STAGES[0];
  let bg = 'var(--color-surface-subtle)';
  let color = 'var(--color-text)';

  if (statusIndex === 1 || statusIndex === 2) {
    bg = 'var(--color-primary-soft)';
    color = 'var(--color-primary-text)';
  } else if (statusIndex === 3 || statusIndex === 4) {
    bg = 'var(--color-success-soft)';
    color = 'var(--color-success-text)';
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-1)',
        padding: 'var(--space-1) var(--space-3)',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: bg,
        color,
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--weight-semibold)',
        whiteSpace: 'nowrap',
      }}
    >
      <iconify-icon icon={stage.icon} aria-hidden="true"></iconify-icon>
      <span>{stage.label}</span>
    </span>
  );
}

function PaymentBadge({ status, method }) {
  const isPaid = status === 'lunas';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 'var(--space-1)',
        padding: 'var(--space-1) var(--space-2)',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: isPaid ? 'var(--color-success-soft)' : 'var(--color-accent-soft)',
        color: isPaid ? 'var(--color-success-text)' : 'var(--color-accent-text)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--weight-semibold)',
        whiteSpace: 'nowrap',
      }}
    >
      <iconify-icon icon={isPaid ? 'lucide:badge-check' : 'lucide:clock-3'} aria-hidden="true"></iconify-icon>
      <span>{isPaid ? (method ? `Lunas • ${method}` : 'Lunas') : 'Belum Lunas'}</span>
    </span>
  );
}

export default function Page() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [statusFilter, setStatusFilter] = useState('aktif');
  const [paymentFilter, setPaymentFilter] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState(null);

  // Payment modal state
  const [payingOrderId, setPayingOrderId] = useState(null);
  const [payMethod, setPayMethod] = useState('Tunai');
  const [alsoMarkPickedUp, setAlsoMarkPickedUp] = useState(false);

  const dialogRef = useRef(null);
  const searchId = useId();
  const paymentSelectId = useId();
  const pickupCheckId = useId();

  const payingOrder = useMemo(
    () => orders.find((o) => o.id === payingOrderId) || null,
    [orders, payingOrderId]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (payingOrderId && !dialog.open) {
      dialog.showModal();
    } else if (!payingOrderId && dialog.open) {
      dialog.close();
    }
  }, [payingOrderId]);

  const counts = useMemo(() => {
    const active = orders.filter((o) => o.statusIndex < 4);
    const ready = active.filter((o) => o.statusIndex === 3);
    const unpaid = active.filter((o) => o.paymentStatus === 'belum_lunas');
    const unpaidTotal = unpaid.reduce((sum, o) => sum + o.totalAmount, 0);
    const todayOrders = orders.filter((o) => o.intakeToday);
    const todayKg = todayOrders.reduce((sum, o) => sum + o.weightKg, 0);

    return {
      aktif: active.length,
      diterima: orders.filter((o) => o.statusIndex === 0).length,
      dicuci: orders.filter((o) => o.statusIndex === 1).length,
      dikeringkan: orders.filter((o) => o.statusIndex === 2).length,
      siap_diambil: ready.length,
      sudah_diambil: orders.filter((o) => o.statusIndex === 4).length,
      unpaidCount: unpaid.length,
      unpaidTotal,
      todayCount: todayOrders.length,
      todayKg,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter === 'aktif' && order.statusIndex >= 4) return false;
      if (statusFilter === 'diterima' && order.statusIndex !== 0) return false;
      if (statusFilter === 'dicuci' && order.statusIndex !== 1) return false;
      if (statusFilter === 'dikeringkan' && order.statusIndex !== 2) return false;
      if (statusFilter === 'siap_diambil' && order.statusIndex !== 3) return false;
      if (statusFilter === 'sudah_diambil' && order.statusIndex !== 4) return false;

      if (paymentFilter !== 'semua' && order.paymentStatus !== paymentFilter) return false;

      if (q) {
        const hay = `${order.orderCode} ${order.invoiceNumber} ${order.customerName} ${order.phone} ${order.serviceName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, paymentFilter, searchQuery]);

  function handleAdvanceStatus(orderId) {
    const target = orders.find((o) => o.id === orderId);
    if (!target || target.statusIndex >= 4) return;
    const prevIndex = target.statusIndex;
    const nextIndex = prevIndex + 1;
    const nextStage = STATUS_STAGES[nextIndex];

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, statusIndex: nextIndex, lastUpdated: 'Baru saja • Dina' }
          : o
      )
    );
    setFeedback({
      message: `${target.orderCode} (${target.customerName}) diperbarui ke ${nextStage.label}.`,
      undo: () => {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? { ...o, statusIndex: prevIndex, lastUpdated: target.lastUpdated }
              : o
          )
        );
        setFeedback(null);
      },
    });
  }

  function handleOpenPayment(order) {
    setPayingOrderId(order.id);
    setPayMethod('Tunai');
    setAlsoMarkPickedUp(order.statusIndex === 3);
  }

  function handleConfirmPayment(event) {
    event.preventDefault();
    if (!payingOrder) return;
    const snapshot = { ...payingOrder };

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== payingOrder.id) return o;
        return {
          ...o,
          paymentStatus: 'lunas',
          paymentMethod: payMethod,
          statusIndex: alsoMarkPickedUp ? 4 : o.statusIndex,
          lastUpdated: 'Baru saja • Dina',
        };
      })
    );
    setPayingOrderId(null);
    setFeedback({
      message: `${snapshot.invoiceNumber} ditandai Lunas (${payMethod})${alsoMarkPickedUp ? ' & Sudah Diambil' : ''}.`,
      undo: () => {
        setOrders((prev) => prev.map((o) => (o.id === snapshot.id ? snapshot : o)));
        setFeedback(null);
      },
    });
  }

  function handleResetFilters() {
    setStatusFilter('aktif');
    setPaymentFilter('semua');
    setSearchQuery('');
  }

  const hasCustomFilter =
    statusFilter !== 'aktif' || paymentFilter !== 'semua' || searchQuery.trim() !== '';

  return (
    <div data-node-id="dashboard.root">
      {/* PAGE HEADER */}
      <div className="db-header-row" data-node-id="dashboard.header">
        <div>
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
            Dashboard Cucian Masuk
          </h1>
          <p
            style={{
              fontSize: 'var(--text-sm)',
              color: 'var(--color-text-secondary)',
              margin: 'var(--space-0)',
            }}
          >
            Kamis, 12 Juni 2026 • Outlet Melati • Kelola status antrean dan pelunasan hari ini.
          </p>
        </div>

        <a
          href="#/cucian-baru"
          className="db-btn db-btn-primary"
          data-action="dashboard-new-order"
        >
          <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
          <span>Cucian Baru</span>
        </a>
      </div>

      {/* KPI SUMMARY STRIP */}
      <section aria-label="Ringkasan operasional" className="db-kpi-grid" data-node-id="dashboard.kpis">
        <button
          type="button"
          className="db-kpi-card"
          aria-pressed={statusFilter === 'aktif' && paymentFilter === 'semua'}
          data-action="kpi-filter-active"
          onClick={() => {
            setStatusFilter('aktif');
            setPaymentFilter('semua');
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
              Cucian Aktif
            </span>
            <iconify-icon icon="lucide:washing-machine" aria-hidden="true" style={{ color: 'var(--color-primary)' }}></iconify-icon>
          </div>
          <div className="db-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
            {counts.aktif} pesanan
          </div>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
            {counts.diterima} diterima • {counts.dicuci + counts.dikeringkan} diproses
          </span>
        </button>

        <button
          type="button"
          className="db-kpi-card"
          aria-pressed={statusFilter === 'siap_diambil'}
          data-action="kpi-filter-ready"
          onClick={() => {
            setStatusFilter('siap_diambil');
            setPaymentFilter('semua');
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
              Siap Diambil
            </span>
            <iconify-icon icon="lucide:package-check" aria-hidden="true" style={{ color: 'var(--color-success)' }}></iconify-icon>
          </div>
          <div className="db-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-success-text)' }}>
            {counts.siap_diambil} pesanan
          </div>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
            Menunggu pelanggan di rak
          </span>
        </button>

        <button
          type="button"
          className="db-kpi-card"
          aria-pressed={paymentFilter === 'belum_lunas'}
          data-action="kpi-filter-unpaid"
          onClick={() => {
            setStatusFilter('aktif');
            setPaymentFilter('belum_lunas');
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
              Tagihan Belum Lunas
            </span>
            <iconify-icon icon="lucide:wallet" aria-hidden="true" style={{ color: 'var(--color-accent)' }}></iconify-icon>
          </div>
          <div className="db-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-accent-text)' }}>
            {formatRupiah(counts.unpaidTotal)}
          </div>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
            {counts.unpaidCount} invoice aktif belum dibayar
          </span>
        </button>

        <div
          className="db-kpi-card"
          style={{ cursor: 'default' }}
          data-node-id="dashboard.kpi-today"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
              Masuk Hari Ini
            </span>
            <iconify-icon icon="lucide:calendar-check-2" aria-hidden="true" style={{ color: 'var(--color-primary)' }}></iconify-icon>
          </div>
          <div className="db-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
            {counts.todayCount} pesanan
          </div>
          <span className="db-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
            Total {counts.todayKg.toFixed(1).replace('.', ',')} kg tercatat
          </span>
        </div>
      </section>

      {/* LIVE FEEDBACK TOAST BANNER */}
      {feedback ? (
        <div
          role="status"
          data-node-id="dashboard.feedback-banner"
          style={{
            backgroundColor: 'var(--color-success-soft)',
            border: '1px solid var(--color-success)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3) var(--space-4)',
            marginBottom: 'var(--space-5)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--color-success-text)', fontWeight: 'var(--weight-medium)' }}>
            <iconify-icon icon="lucide:check-circle-2" aria-hidden="true"></iconify-icon>
            <span>{feedback.message}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            {feedback.undo ? (
              <button
                type="button"
                className="db-btn db-btn-secondary db-btn-sm"
                data-action="undo-last-update"
                onClick={feedback.undo}
              >
                Urungkan
              </button>
            ) : null}
            <button
              type="button"
              className="db-btn db-btn-secondary db-btn-sm"
              aria-label="Tutup notifikasi"
              data-action="dismiss-feedback"
              onClick={() => setFeedback(null)}
            >
              Tutup
            </button>
          </div>
        </div>
      ) : null}

      {/* FILTERS & SEARCH TOOLBAR */}
      <section className="db-toolbar" aria-label="Filter dan pencarian pesanan" data-node-id="dashboard.filters">
        <div className="db-filter-row">
          <div className="db-pills" role="group" aria-label="Filter status cucian">
            {[
              { id: 'aktif', label: `Semua Aktif (${counts.aktif})` },
              { id: 'diterima', label: `Diterima (${counts.diterima})` },
              { id: 'dicuci', label: `Dicuci (${counts.dicuci})` },
              { id: 'dikeringkan', label: `Disetrika (${counts.dikeringkan})` },
              { id: 'siap_diambil', label: `Siap Diambil (${counts.siap_diambil})` },
              { id: 'sudah_diambil', label: `Sudah Diambil (${counts.sudah_diambil})` },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                className="db-pill"
                aria-pressed={statusFilter === pill.id}
                data-action={`filter-status-${pill.id}`}
                onClick={() => setStatusFilter(pill.id)}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        <div className="db-search-row">
          <div style={{ position: 'relative' }}>
            <label htmlFor={searchId} style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden' }}>
              Cari nama pelanggan atau kode pesanan
            </label>
            <iconify-icon
              icon="lucide:search"
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: 'var(--space-3)',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--color-text-muted)',
                pointerEvents: 'none',
              }}
            ></iconify-icon>
            <input
              id={searchId}
              type="search"
              className="db-input"
              style={{ paddingLeft: 'var(--space-10)' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pelanggan, kode pesanan (LDY-…), atau nomor HP…"
            />
          </div>

          <div>
            <label htmlFor={paymentSelectId} style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden' }}>
              Filter status pembayaran
            </label>
            <select
              id={paymentSelectId}
              className="db-select"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              data-action="filter-payment-select"
            >
              <option value="semua">Semua Pembayaran</option>
              <option value="belum_lunas">Belum Lunas</option>
              <option value="lunas">Sudah Lunas</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
          <span className="db-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            Menampilkan {filteredOrders.length} dari {orders.length} pesanan
          </span>
          {hasCustomFilter ? (
            <button
              type="button"
              className="db-btn db-btn-secondary db-btn-sm"
              data-action="reset-dashboard-filters"
              onClick={handleResetFilters}
            >
              Reset Filter
            </button>
          ) : null}
        </div>
      </section>

      {/* EMPTY STATE OR ORDER LIST */}
      {filteredOrders.length === 0 ? (
        <section
          data-node-id="dashboard.empty-state"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--space-10) var(--space-6)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 'var(--space-3)',
          }}
        >
          <iconify-icon icon="lucide:inbox" aria-hidden="true" style={{ fontSize: 'var(--text-3xl)', color: 'var(--color-text-muted)' }}></iconify-icon>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
            Tidak ada pesanan pada filter ini
          </h2>
          <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Coba ubah kata kunci pencarian atau tampilkan semua pesanan aktif.
          </p>
          <button
            type="button"
            className="db-btn db-btn-secondary db-btn-sm"
            data-action="empty-reset-filters"
            onClick={handleResetFilters}
          >
            Tampilkan Semua Aktif
          </button>
        </section>
      ) : (
        <>
          {/* DESKTOP TABLE */}
          <section className="db-table-wrap" aria-label="Tabel daftar cucian" data-node-id="dashboard.table">
            <table className="db-table">
              <thead>
                <tr>
                  <th scope="col">Kode &amp; Pelanggan</th>
                  <th scope="col">Layanan &amp; Berat</th>
                  <th scope="col">Status Cucian</th>
                  <th scope="col">Tagihan</th>
                  <th scope="col">Estimasi</th>
                  <th scope="col">Aksi Cepat</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => {
                  const stage = STATUS_STAGES[order.statusIndex];
                  return (
                    <tr key={order.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            <span
                              className="db-tabular"
                              style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)' }}
                            >
                              {order.orderCode}
                            </span>
                          </div>
                          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                            {order.customerName}
                          </span>
                          <span className="db-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                            {order.phone}
                          </span>
                          {order.note ? (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 'var(--space-1)',
                                fontSize: 'var(--text-xs)',
                                color: 'var(--color-accent-text)',
                                backgroundColor: 'var(--color-accent-soft)',
                                padding: 'var(--space-0) var(--space-2)',
                                borderRadius: 'var(--radius-xs)',
                                alignSelf: 'flex-start',
                                marginTop: 'var(--space-1)',
                              }}
                            >
                              <iconify-icon icon="lucide:sticky-note" aria-hidden="true"></iconify-icon>
                              <span>{order.note}</span>
                            </span>
                          ) : null}
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }}>
                            {order.serviceName}
                          </span>
                          <span className="db-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                            {order.qtyLabel}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
                          <StatusBadge statusIndex={order.statusIndex} />
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                            {order.lastUpdated}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
                          <span className="db-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                            {formatRupiah(order.totalAmount)}
                          </span>
                          <PaymentBadge status={order.paymentStatus} method={order.paymentMethod} />
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                          <span
                            className="db-tabular"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 'var(--text-xs)',
                              fontWeight: order.isDueToday ? 'var(--weight-semibold)' : 'var(--weight-regular)',
                              color: order.isDueToday ? 'var(--color-accent-text)' : 'var(--color-text)',
                            }}
                          >
                            {order.estimatedDone}
                          </span>
                          <span className="db-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                            Masuk {order.intakeLabel}
                          </span>
                        </div>
                      </td>

                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                          {stage.nextLabel ? (
                            <button
                              type="button"
                              className="db-action-btn"
                              data-action={`advance-order-${order.id}`}
                              onClick={() => handleAdvanceStatus(order.id)}
                            >
                              <span>{stage.nextLabel}</span>
                              <iconify-icon icon="lucide:chevron-right" aria-hidden="true"></iconify-icon>
                            </button>
                          ) : null}

                          {order.paymentStatus === 'belum_lunas' ? (
                            <button
                              type="button"
                              className="db-action-btn db-pay-btn"
                              data-action={`pay-order-${order.id}`}
                              onClick={() => handleOpenPayment(order)}
                            >
                              <iconify-icon icon="lucide:banknote" aria-hidden="true"></iconify-icon>
                              <span>Lunasi</span>
                            </button>
                          ) : null}

                          <a
                            href="#/pesanan"
                            className="db-action-btn db-link-btn"
                            data-action={`detail-order-${order.id}`}
                          >
                            <span>Invoice</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {/* MOBILE CARDS */}
          <section className="db-mobile-cards" aria-label="Kartu daftar cucian" data-node-id="dashboard.mobile-cards">
            {filteredOrders.map((order) => {
              const stage = STATUS_STAGES[order.statusIndex];
              return (
                <article
                  key={order.id}
                  style={{
                    backgroundColor: 'var(--color-surface-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-4)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-3)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
                    <div>
                      <div className="db-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)' }}>
                        {order.orderCode}
                      </div>
                      <div style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)' }}>
                        {order.customerName}
                      </div>
                      <div className="db-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                        {order.phone}
                      </div>
                    </div>
                    <StatusBadge statusIndex={order.statusIndex} />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 'var(--space-3)',
                      paddingBlock: 'var(--space-2)',
                      borderTop: '1px solid var(--color-border)',
                      borderBottom: '1px solid var(--color-border)',
                      fontSize: 'var(--text-sm)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'var(--weight-medium)' }}>{order.serviceName}</div>
                      <div className="db-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                        {order.qtyLabel} • Est. {order.estimatedDone}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 'var(--space-1)' }}>
                      <span className="db-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>
                        {formatRupiah(order.totalAmount)}
                      </span>
                      <PaymentBadge status={order.paymentStatus} method={order.paymentMethod} />
                    </div>
                  </div>

                  {order.note ? (
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-accent-text)', backgroundColor: 'var(--color-accent-soft)', padding: 'var(--space-1) var(--space-2)', borderRadius: 'var(--radius-xs)' }}>
                      Catatan: {order.note}
                    </div>
                  ) : null}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    {stage.nextLabel ? (
                      <button
                        type="button"
                        className="db-action-btn"
                        style={{ flex: 1 }}
                        onClick={() => handleAdvanceStatus(order.id)}
                      >
                        <span>{stage.nextLabel}</span>
                        <iconify-icon icon="lucide:chevron-right" aria-hidden="true"></iconify-icon>
                      </button>
                    ) : null}
                    {order.paymentStatus === 'belum_lunas' ? (
                      <button
                        type="button"
                        className="db-action-btn db-pay-btn"
                        onClick={() => handleOpenPayment(order)}
                      >
                        Lunasi
                      </button>
                    ) : null}
                    <a href="#/pesanan" className="db-action-btn db-link-btn">
                      Invoice
                    </a>
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}

      {/* NATIVE DIALOG FOR RECORDING PAYMENT */}
      <dialog
        ref={dialogRef}
        className="db-dialog"
        aria-labelledby="pay-dialog-title"
        data-node-id="dashboard.payment-dialog"
        onClose={() => setPayingOrderId(null)}
        onCancel={(e) => {
          e.preventDefault();
          setPayingOrderId(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setPayingOrderId(null);
          }
        }}
      >
        {payingOrder ? (
          <form onSubmit={handleConfirmPayment} style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
              <div>
                <h2
                  id="pay-dialog-title"
                  style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}
                >
                  Catat Pelunasan Tagihan
                </h2>
                <p style={{ margin: 'var(--space-1) var(--space-0) var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>
                  {payingOrder.invoiceNumber} • {payingOrder.customerName}
                </p>
              </div>
              <button
                type="button"
                className="db-btn db-btn-secondary db-btn-sm"
                aria-label="Tutup dialog"
                onClick={() => setPayingOrderId(null)}
              >
                <iconify-icon icon="lucide:x" aria-hidden="true"></iconify-icon>
              </button>
            </div>

            <div
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>Total yang dibayar</span>
              <span className="db-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                {formatRupiah(payingOrder.totalAmount)}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
                Metode Pembayaran di Tempat
              </span>
              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <button
                  type="button"
                  className="db-method-btn"
                  aria-pressed={payMethod === 'Tunai'}
                  data-action="select-pay-tunai"
                  onClick={() => setPayMethod('Tunai')}
                >
                  <iconify-icon icon="lucide:banknote" aria-hidden="true"></iconify-icon>
                  <span>Tunai</span>
                </button>
                <button
                  type="button"
                  className="db-method-btn"
                  aria-pressed={payMethod === 'Transfer'}
                  data-action="select-pay-transfer"
                  onClick={() => setPayMethod('Transfer')}
                >
                  <iconify-icon icon="lucide:landmark" aria-hidden="true"></iconify-icon>
                  <span>Transfer</span>
                </button>
              </div>
            </div>

            <label
              htmlFor={pickupCheckId}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-secondary)',
                cursor: 'pointer',
              }}
            >
              <input
                id={pickupCheckId}
                type="checkbox"
                checked={alsoMarkPickedUp}
                onChange={(e) => setAlsoMarkPickedUp(e.target.checked)}
                style={{ accentColor: 'var(--color-primary)' }}
              />
              <span>Sekaligus tandai cucian sudah diambil pelanggan</span>
            </label>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
              <button
                type="button"
                className="db-btn db-btn-secondary"
                onClick={() => setPayingOrderId(null)}
              >
                Batal
              </button>
              <button type="submit" className="db-btn db-btn-primary" data-action="confirm-payment">
                <iconify-icon icon="lucide:check" aria-hidden="true"></iconify-icon>
                <span>Konfirmasi Lunas</span>
              </button>
            </div>
          </form>
        ) : null}
      </dialog>
    </div>
  );
}
