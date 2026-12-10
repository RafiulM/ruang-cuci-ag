import { useState, useMemo, useId } from 'react';

export const css = `
:scope {
  box-sizing: border-box;
}

:scope *,
:scope *::before,
:scope *::after {
  box-sizing: border-box;
}

.lp-tabular {
  font-variant-numeric: tabular-nums;
}

.lp-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.lp-period-group {
  display: inline-flex;
  padding: var(--space-1);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  gap: var(--space-1);
  flex-wrap: wrap;
}

.lp-period-btn {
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

.lp-period-btn[aria-pressed="true"] {
  background-color: var(--color-surface-elevated);
  color: var(--color-primary-text);
  border-color: var(--color-border);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--color-ink) 6%, transparent);
}

.lp-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.lp-insight-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.85fr);
  gap: var(--space-5);
  margin-bottom: var(--space-6);
}

.lp-card {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
}

.lp-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-sm);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  text-decoration: none;
  cursor: pointer;
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  white-space: nowrap;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.lp-btn:hover {
  background-color: var(--color-surface);
  border-color: var(--color-primary);
  color: var(--color-primary-text);
}

.lp-pill {
  padding: var(--space-1) var(--space-3);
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

.lp-pill[aria-pressed="true"] {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  font-weight: var(--weight-semibold);
}

.lp-input {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
}

.lp-input:focus {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.lp-table-wrap {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.lp-table {
  width: 100%;
  border-collapse: collapse;
}

.lp-table th {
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

.lp-table td {
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-border);
  font-size: var(--text-sm);
  vertical-align: middle;
}

.lp-table tbody tr:last-child td {
  border-bottom: none;
}

.lp-mobile-list {
  display: none;
  flex-direction: column;
  gap: var(--space-3);
}

.lp-period-btn:focus-visible,
.lp-btn:focus-visible,
.lp-pill:focus-visible,
.lp-input:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@media (max-width: 1120px) {
  .lp-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .lp-insight-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 860px) {
  .lp-table-wrap {
    display: none;
  }

  .lp-mobile-list {
    display: flex;
  }
}

@media (max-width: 600px) {
  .lp-kpi-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lp-period-btn,
  .lp-btn,
  .lp-pill {
    transition: none;
  }
}
`;

const COMPLETED_ARCHIVE = [
  {
    id: 'arc-1',
    periodTags: ['hari', 'minggu', 'bulan'],
    completedAt: '12 Jun, 11:20',
    orderCode: 'LDY-240610-019',
    invoiceNumber: 'INV-240610-019',
    customerName: 'Nadia Rahma',
    serviceCategory: 'Cuci Kering Setrika',
    qtyLabel: '4,0 kg',
    weightKg: 4.0,
    pcsCount: 0,
    totalAmount: 32000,
    paymentMethod: 'Tunai',
    status: 'sudah_diambil',
  },
  {
    id: 'arc-2',
    periodTags: ['hari', 'minggu', 'bulan'],
    completedAt: '12 Jun, 09:45',
    orderCode: 'LDY-240611-004',
    invoiceNumber: 'INV-240611-004',
    customerName: 'Fajar Nugroho',
    serviceCategory: 'Cuci Setrika Express',
    qtyLabel: '3,0 kg',
    weightKg: 3.0,
    pcsCount: 0,
    totalAmount: 36000,
    paymentMethod: 'Transfer',
    status: 'sudah_diambil',
  },
  {
    id: 'arc-3',
    periodTags: ['hari', 'minggu', 'bulan'],
    completedAt: '12 Jun, 08:30',
    orderCode: 'LDY-240609-012',
    invoiceNumber: 'INV-240609-012',
    customerName: 'Tika Sari',
    serviceCategory: 'Bed Cover Besar',
    qtyLabel: '2 pcs',
    weightKg: 0,
    pcsCount: 2,
    totalAmount: 50000,
    paymentMethod: 'Transfer',
    status: 'sudah_diambil',
  },
  {
    id: 'arc-4',
    periodTags: ['minggu', 'bulan'],
    completedAt: '10 Jun, 18:10',
    orderCode: 'LDY-240610-014',
    invoiceNumber: 'INV-240610-014',
    customerName: 'Hendra Wijaya',
    serviceCategory: 'Cuci Kering Setrika',
    qtyLabel: '4,0 kg + 1 pcs',
    weightKg: 4.0,
    pcsCount: 1,
    totalAmount: 57000,
    paymentMethod: 'Tunai',
    status: 'sudah_diambil',
  },
  {
    id: 'arc-5',
    periodTags: ['minggu', 'bulan'],
    completedAt: '09 Jun, 16:40',
    orderCode: 'LDY-240607-008',
    invoiceNumber: 'INV-240607-008',
    customerName: 'Sari Wulandari',
    serviceCategory: 'Cuci Lipat Reguler',
    qtyLabel: '6,5 kg',
    weightKg: 6.5,
    pcsCount: 0,
    totalAmount: 39000,
    paymentMethod: 'Tunai',
    status: 'sudah_diambil',
  },
  {
    id: 'arc-6',
    periodTags: ['minggu', 'bulan'],
    completedAt: '08 Jun, 14:15',
    orderCode: 'LDY-240608-003',
    invoiceNumber: 'INV-240608-003',
    customerName: 'Riko Mahendra',
    serviceCategory: 'Cuci Setrika Express',
    qtyLabel: '2,5 kg',
    weightKg: 2.5,
    pcsCount: 0,
    totalAmount: 0,
    paymentMethod: '-',
    status: 'dibatalkan',
  },
  {
    id: 'arc-7',
    periodTags: ['bulan'],
    completedAt: '04 Jun, 19:05',
    orderCode: 'LDY-240602-009',
    invoiceNumber: 'INV-240602-009',
    customerName: 'Sari Wulandari',
    serviceCategory: 'Cuci Kering Setrika',
    qtyLabel: '5,0 kg',
    weightKg: 5.0,
    pcsCount: 0,
    totalAmount: 40000,
    paymentMethod: 'Transfer',
    status: 'sudah_diambil',
  },
  {
    id: 'arc-8',
    periodTags: ['bulan'],
    completedAt: '02 Jun, 15:20',
    orderCode: 'LDY-240601-005',
    invoiceNumber: 'INV-240601-005',
    customerName: 'Budi Santoso',
    serviceCategory: 'Cuci Setrika Express',
    qtyLabel: '3,5 kg',
    weightKg: 3.5,
    pcsCount: 0,
    totalAmount: 42000,
    paymentMethod: 'Transfer',
    status: 'sudah_diambil',
  },
  {
    id: 'arc-9',
    periodTags: ['bulan'],
    completedAt: '01 Jun, 17:50',
    orderCode: 'LDY-240530-011',
    invoiceNumber: 'INV-240530-011',
    customerName: 'Maya Putri',
    serviceCategory: 'Cuci Lipat Reguler',
    qtyLabel: '7,0 kg',
    weightKg: 7.0,
    pcsCount: 0,
    totalAmount: 42000,
    paymentMethod: 'Tunai',
    status: 'sudah_diambil',
  },
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

export default function Page() {
  const [period, setPeriod] = useState('minggu');
  const [statusFilter, setStatusFilter] = useState('semua');
  const [search, setSearch] = useState('');
  const [exportNotice, setExportNotice] = useState('');

  const searchId = useId();

  const periodRows = useMemo(
    () => COMPLETED_ARCHIVE.filter((row) => row.periodTags.includes(period)),
    [period]
  );

  const metrics = useMemo(() => {
    const completed = periodRows.filter((r) => r.status === 'sudah_diambil');
    const cancelled = periodRows.filter((r) => r.status === 'dibatalkan');
    const totalRevenue = completed.reduce((s, r) => s + r.totalAmount, 0);
    const cashRevenue = completed
      .filter((r) => r.paymentMethod === 'Tunai')
      .reduce((s, r) => s + r.totalAmount, 0);
    const transferRevenue = completed
      .filter((r) => r.paymentMethod === 'Transfer')
      .reduce((s, r) => s + r.totalAmount, 0);
    const totalKg = completed.reduce((s, r) => s + r.weightKg, 0);
    const totalPcs = completed.reduce((s, r) => s + r.pcsCount, 0);

    const byServiceMap = {};
    completed.forEach((r) => {
      byServiceMap[r.serviceCategory] = (byServiceMap[r.serviceCategory] || 0) + r.totalAmount;
    });
    const byService = Object.entries(byServiceMap)
      .map(([name, amount]) => ({ name, amount }))
      .sort((a, b) => b.amount - a.amount);

    return {
      completedCount: completed.length,
      cancelledCount: cancelled.length,
      totalRevenue,
      cashRevenue,
      transferRevenue,
      totalKg,
      totalPcs,
      byService,
    };
  }, [periodRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return periodRows.filter((row) => {
      if (statusFilter !== 'semua' && row.status !== statusFilter) return false;
      if (q) {
        const hay = `${row.orderCode} ${row.invoiceNumber} ${row.customerName} ${row.serviceCategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [periodRows, statusFilter, search]);

  const periodLabel =
    period === 'hari'
      ? 'Hari Ini (12 Jun 2026)'
      : period === 'minggu'
        ? '7 Hari Terakhir (6–12 Jun 2026)'
        : 'Bulan Ini (Juni 2026)';

  return (
    <div data-node-id="laporan.root">
      <div className="lp-header-row" data-node-id="laporan.header">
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
            Riwayat &amp; Laporan Sederhana
          </h1>
          <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Ringkasan pendapatan lunas, volume kiloan, dan arsip pesanan selesai untuk {periodLabel}.
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3)' }}>
          <div className="lp-period-group" role="group" aria-label="Pilih periode laporan">
            {[
              { id: 'hari', label: 'Hari Ini' },
              { id: 'minggu', label: '7 Hari' },
              { id: 'bulan', label: 'Juni 2026' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className="lp-period-btn"
                aria-pressed={period === p.id}
                data-action={`select-period-${p.id}`}
                onClick={() => {
                  setPeriod(p.id);
                  setExportNotice('');
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="lp-btn"
            data-action="export-report-csv"
            onClick={() => setExportNotice(`Ringkasan periode ${periodLabel} (${metrics.completedCount} transaksi) disiapkan untuk unduhan CSV.`)}
          >
            <iconify-icon icon="lucide:download" aria-hidden="true"></iconify-icon>
            <span>Ekspor Ringkasan</span>
          </button>
        </div>
      </div>

      {exportNotice ? (
        <div
          role="status"
          style={{
            backgroundColor: 'var(--color-primary-soft)',
            border: '1px solid var(--color-primary)',
            color: 'var(--color-primary-text)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-3) var(--space-4)',
            marginBottom: 'var(--space-5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 'var(--text-sm)',
          }}
        >
          <span>{exportNotice}</span>
          <button type="button" className="lp-btn" onClick={() => setExportNotice('')}>
            Tutup
          </button>
        </div>
      ) : null}

      {/* KPI STRIP */}
      <section className="lp-kpi-grid" aria-label="Metrik periode" data-node-id="laporan.kpis">
        <div className="lp-card">
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
            Total Pendapatan Lunas
          </div>
          <div className="lp-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)', marginTop: 'var(--space-1)' }}>
            {formatRupiah(metrics.totalRevenue)}
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
            {periodLabel}
          </div>
        </div>

        <div className="lp-card">
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
            Pesanan Selesai Diambil
          </div>
          <div className="lp-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', marginTop: 'var(--space-1)' }}>
            {metrics.completedCount} pesanan
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
            {metrics.cancelledCount > 0 ? `${metrics.cancelledCount} pesanan dibatalkan` : 'Tidak ada pembatalan'}
          </div>
        </div>

        <div className="lp-card">
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
            Tunai vs Transfer
          </div>
          <div className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', marginTop: 'var(--space-2)', color: 'var(--color-text)' }}>
            Tunai: {formatRupiah(metrics.cashRevenue)}
          </div>
          <div className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', marginTop: 'var(--space-1)', color: 'var(--color-primary-text)' }}>
            Transfer: {formatRupiah(metrics.transferRevenue)}
          </div>
        </div>

        <div className="lp-card">
          <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)' }}>
            Volume Cucian Selesai
          </div>
          <div className="lp-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', marginTop: 'var(--space-1)' }}>
            {metrics.totalKg.toFixed(1).replace('.', ',')} kg
          </div>
          <div className="lp-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
            Ditambah {metrics.totalPcs} item satuan (pcs)
          </div>
        </div>
      </section>

      {/* REVENUE BREAKDOWN */}
      <section className="lp-insight-grid" aria-label="Rincian pendapatan" data-node-id="laporan.breakdown">
        <div className="lp-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
            Pendapatan per Jenis Layanan
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {metrics.byService.map((row) => {
              const pct = metrics.totalRevenue > 0 ? Math.round((row.amount / metrics.totalRevenue) * 100) : 0;
              return (
                <div key={row.name} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                    <span style={{ fontWeight: 'var(--weight-medium)' }}>{row.name}</span>
                    <span className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>
                      {formatRupiah(row.amount)} ({pct}%)
                    </span>
                  </div>
                  <div style={{ height: 'var(--space-2)', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-surface)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: 'var(--color-primary)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lp-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0) var(--space-0) var(--space-2)' }}>
              Komposisi Pembayaran
            </h2>
            <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-normal)' }}>
              Seluruh pelunasan dicatat manual oleh staff saat pelanggan membayar tunai atau transfer di meja outlet.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)' }}>Tunai di Kasir</span>
              <strong className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>
                {metrics.totalRevenue > 0 ? Math.round((metrics.cashRevenue / metrics.totalRevenue) * 100) : 0}%
              </strong>
            </div>
            <div style={{ backgroundColor: 'var(--color-primary-soft)', borderRadius: 'var(--radius-md)', padding: 'var(--space-3) var(--space-4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-primary-text)' }}>Transfer Manual</span>
              <strong className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-primary-text)' }}>
                {metrics.totalRevenue > 0 ? Math.round((metrics.transferRevenue / metrics.totalRevenue) * 100) : 0}%
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* ARCHIVE FILTER TOOLBAR */}
      <div
        data-node-id="laporan.toolbar"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          {[
            { id: 'semua', label: `Semua (${periodRows.length})` },
            { id: 'sudah_diambil', label: `Selesai (${metrics.completedCount})` },
            { id: 'dibatalkan', label: `Dibatalkan (${metrics.cancelledCount})` },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              className="lp-pill"
              aria-pressed={statusFilter === pill.id}
              onClick={() => setStatusFilter(pill.id)}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div style={{ minWidth: '240px', flex: '0 1 320px' }}>
          <label htmlFor={searchId} style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden' }}>
            Cari arsip transaksi
          </label>
          <input
            id={searchId}
            type="search"
            className="lp-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode pesanan atau pelanggan…"
          />
        </div>
      </div>

      {/* DESKTOP ARCHIVE TABLE */}
      <section className="lp-table-wrap" aria-label="Tabel riwayat pesanan" data-node-id="laporan.table">
        <table className="lp-table">
          <thead>
            <tr>
              <th scope="col">Waktu Selesai</th>
              <th scope="col">Kode &amp; Invoice</th>
              <th scope="col">Pelanggan</th>
              <th scope="col">Layanan</th>
              <th scope="col">Status &amp; Bayar</th>
              <th scope="col">Total</th>
              <th scope="col">Nota</th>
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((row) => (
              <tr key={row.id}>
                <td className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
                  {row.completedAt}
                </td>
                <td>
                  <div className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)' }}>
                    {row.orderCode}
                  </div>
                  <div className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    {row.invoiceNumber}
                  </div>
                </td>
                <td style={{ fontWeight: 'var(--weight-semibold)' }}>{row.customerName}</td>
                <td>
                  <div>{row.serviceCategory}</div>
                  <div className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    {row.qtyLabel}
                  </div>
                </td>
                <td>
                  <span
                    style={{
                      display: 'inline-flex',
                      padding: 'var(--space-1) var(--space-2)',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: 'var(--text-xs)',
                      fontWeight: 'var(--weight-semibold)',
                      backgroundColor: row.status === 'sudah_diambil' ? 'var(--color-success-soft)' : 'var(--color-danger-soft)',
                      color: row.status === 'sudah_diambil' ? 'var(--color-success-text)' : 'var(--color-danger-text)',
                    }}
                  >
                    {row.status === 'sudah_diambil' ? `Selesai • ${row.paymentMethod}` : 'Dibatalkan'}
                  </span>
                </td>
                <td className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>
                  {row.status === 'sudah_diambil' ? formatRupiah(row.totalAmount) : '-'}
                </td>
                <td>
                  <a href="#/pesanan" className="lp-btn">
                    Lihat
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* MOBILE ARCHIVE LIST */}
      <section className="lp-mobile-list" aria-label="Daftar riwayat pesanan" data-node-id="laporan.mobile-list">
        {filteredRows.map((row) => (
          <article key={row.id} className="lp-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
              <strong style={{ fontSize: 'var(--text-sm)' }}>{row.customerName}</strong>
              <span className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>
                {row.status === 'sudah_diambil' ? formatRupiah(row.totalAmount) : 'Dibatalkan'}
              </span>
            </div>
            <div className="lp-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              {row.orderCode} • {row.completedAt}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                {row.serviceCategory} ({row.qtyLabel})
              </span>
              <a href="#/pesanan" className="lp-btn">Nota</a>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
