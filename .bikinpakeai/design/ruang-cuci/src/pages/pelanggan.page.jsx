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

.pl-tabular {
  font-variant-numeric: tabular-nums;
}

.pl-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.pl-stat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.pl-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.9fr);
  gap: var(--space-6);
  align-items: start;
}

.pl-detail-sticky {
  position: sticky;
  top: var(--space-6);
}

.pl-btn {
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

.pl-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.pl-btn-primary:hover {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.pl-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.pl-btn-secondary:hover {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.pl-btn-sm {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
}

.pl-pill {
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

.pl-pill:hover {
  border-color: var(--color-primary);
  color: var(--color-text);
}

.pl-pill[aria-pressed="true"] {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  font-weight: var(--weight-semibold);
}

.pl-input,
.pl-textarea {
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

.pl-input:focus,
.pl-textarea:focus {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.pl-row-btn {
  width: 100%;
  text-align: left;
  padding: var(--space-4) var(--space-5);
  border: none;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  font-family: var(--font-sans);
  cursor: pointer;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
  transition: background-color 140ms ease;
}

.pl-row-btn:last-child {
  border-bottom: none;
}

.pl-row-btn:hover {
  background-color: var(--color-surface);
}

.pl-row-btn[aria-current="true"] {
  background-color: var(--color-primary-soft);
}

.pl-dialog {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-0);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  width: min(480px, calc(100vw - var(--space-8)));
  box-shadow: 0 24px 48px color-mix(in srgb, var(--color-ink) 22%, transparent);
}

.pl-dialog::backdrop {
  background-color: color-mix(in srgb, var(--color-ink) 52%, transparent);
  backdrop-filter: blur(2px);
}

.pl-btn:focus-visible,
.pl-pill:focus-visible,
.pl-input:focus-visible,
.pl-textarea:focus-visible,
.pl-row-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@media (max-width: 1040px) {
  .pl-main-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .pl-detail-sticky {
    position: static;
  }
}

@media (max-width: 680px) {
  .pl-stat-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pl-btn,
  .pl-pill,
  .pl-input,
  .pl-textarea,
  .pl-row-btn {
    transition: none;
  }
}
`;

const INITIAL_CUSTOMERS = [
  {
    id: 'cust-1',
    name: 'Sari Wulandari',
    phone: '0812-3456-7890',
    address: 'Jl. Kemang Utara No. 8, Jakarta Selatan',
    notes: 'Pewangi lembut, lipat rapi',
    activeOrders: 1,
    totalOrders: 14,
    totalSpent: 412000,
    joined: '14 Jan 2026',
    recentOrders: [
      { code: 'LDY-240612-001', date: '10 Jun 2026', service: 'Cuci Kering Setrika • 3,5 kg', total: 28000, status: 'Siap Diambil' },
      { code: 'LDY-240602-009', date: '02 Jun 2026', service: 'Cuci Kering Setrika • 4,0 kg', total: 32000, status: 'Sudah Diambil' },
    ],
  },
  {
    id: 'cust-2',
    name: 'Budi Santoso',
    phone: '0813-9876-5432',
    address: 'Komplek Melati Blok B-3',
    notes: 'Jangan pakai pewangi (alergi parfum)',
    activeOrders: 1,
    totalOrders: 9,
    totalSpent: 248000,
    joined: '03 Feb 2026',
    recentOrders: [
      { code: 'LDY-240612-002', date: '12 Jun 2026', service: 'Cuci Setrika Express • 2,0 kg', total: 24000, status: 'Dicuci' },
      { code: 'LDY-240528-011', date: '28 Mei 2026', service: 'Cuci Setrika Express • 2,5 kg', total: 30000, status: 'Sudah Diambil' },
    ],
  },
  {
    id: 'cust-3',
    name: 'Rina Kusuma',
    phone: '0857-2233-4411',
    address: 'Jl. Bangka II No. 21',
    notes: 'Periksa noda di ujung selimut',
    activeOrders: 1,
    totalOrders: 6,
    totalSpent: 195000,
    joined: '19 Feb 2026',
    recentOrders: [
      { code: 'LDY-240612-003', date: '11 Jun 2026', service: 'Bed Cover Besar • 1 pcs', total: 25000, status: 'Disetrika' },
    ],
  },
  {
    id: 'cust-4',
    name: 'Agus Pratama',
    phone: '0818-4455-6677',
    address: 'Kost Melati Kamar 12',
    notes: '',
    activeOrders: 1,
    totalOrders: 11,
    totalSpent: 324000,
    joined: '05 Jan 2026',
    recentOrders: [
      { code: 'LDY-240612-004', date: '10 Jun 2026', service: 'Cuci Kering Setrika • 4,5 kg', total: 36000, status: 'Siap Diambil' },
    ],
  },
  {
    id: 'cust-5',
    name: 'Maya Putri',
    phone: '0821-8899-1122',
    address: 'Jl. Kemang Selatan VIII No. 3',
    notes: 'Pisahkan baju putih & seragam sekolah',
    activeOrders: 1,
    totalOrders: 8,
    totalSpent: 266000,
    joined: '22 Mar 2026',
    recentOrders: [
      { code: 'LDY-240612-005', date: '12 Jun 2026', service: 'Cuci Lipat Reguler • 5,5 kg', total: 33000, status: 'Diterima' },
    ],
  },
  {
    id: 'cust-6',
    name: 'Hendra Wijaya',
    phone: '0811-7788-9900',
    address: 'Cluster Melati Asri No. 17',
    notes: 'Pisahkan kemeja kerja',
    activeOrders: 0,
    totalOrders: 16,
    totalSpent: 642000,
    joined: '10 Des 2025',
    recentOrders: [
      { code: 'LDY-240610-014', date: '08 Jun 2026', service: 'Cuci Kering Setrika + Bed Cover', total: 57000, status: 'Sudah Diambil' },
    ],
  },
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

export default function Page() {
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [selectedId, setSelectedId] = useState(INITIAL_CUSTOMERS[0].id);
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState('semua');
  const [toast, setToast] = useState('');

  // Modal state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formName, setFormName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  const dialogRef = useRef(null);
  const searchId = useId();
  const fNameId = useId();
  const fPhoneId = useId();
  const fAddrId = useId();
  const fNotesId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (filterMode === 'aktif' && c.activeOrders === 0) return false;
      if (filterMode === 'catatan' && !c.notes.trim()) return false;
      if (q) {
        const hay = `${c.name} ${c.phone} ${c.address} ${c.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [customers, search, filterMode]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedId) || filteredCustomers[0] || null,
    [customers, selectedId, filteredCustomers]
  );

  const stats = useMemo(() => {
    return {
      total: customers.length,
      withActive: customers.filter((c) => c.activeOrders > 0).length,
      withNotes: customers.filter((c) => Boolean(c.notes.trim())).length,
    };
  }, [customers]);

  function openAddDialog() {
    setEditingId(null);
    setFormName('');
    setFormPhone('');
    setFormAddress('');
    setFormNotes('');
    setFormError('');
    setDialogOpen(true);
  }

  function openEditDialog(cust) {
    setEditingId(cust.id);
    setFormName(cust.name);
    setFormPhone(cust.phone);
    setFormAddress(cust.address);
    setFormNotes(cust.notes);
    setFormError('');
    setDialogOpen(true);
  }

  function handleSaveCustomer(event) {
    event.preventDefault();
    if (!formName.trim() || formPhone.replace(/[^0-9]/g, '').length < 9) {
      setFormError('Nama pelanggan dan nomor HP (minimal 9 digit) wajib diisi.');
      return;
    }

    if (editingId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                name: formName.trim(),
                phone: formPhone.trim(),
                address: formAddress.trim(),
                notes: formNotes.trim(),
              }
            : c
        )
      );
      setToast(`Data pelanggan ${formName.trim()} berhasil diperbarui.`);
    } else {
      const created = {
        id: `cust-${Date.now()}`,
        name: formName.trim(),
        phone: formPhone.trim(),
        address: formAddress.trim(),
        notes: formNotes.trim(),
        activeOrders: 0,
        totalOrders: 0,
        totalSpent: 0,
        joined: '12 Jun 2026',
        recentOrders: [],
      };
      setCustomers((prev) => [created, ...prev]);
      setSelectedId(created.id);
      setToast(`Pelanggan baru ${created.name} ditambahkan ke direktori.`);
    }
    setDialogOpen(false);
  }

  return (
    <div data-node-id="pelanggan.root">
      <div className="pl-header-row" data-node-id="pelanggan.header">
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
            Data Pelanggan
          </h1>
          <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Daftar pelanggan Outlet Melati beserta nomor HP verifikasi lacak dan preferensi khusus cucian.
          </p>
        </div>

        <button
          type="button"
          className="pl-btn pl-btn-primary"
          data-action="add-customer"
          onClick={openAddDialog}
        >
          <iconify-icon icon="lucide:user-plus" aria-hidden="true"></iconify-icon>
          <span>Tambah Pelanggan</span>
        </button>
      </div>

      {/* STATS */}
      <section className="pl-stat-grid" aria-label="Ringkasan pelanggan" data-node-id="pelanggan.stats">
        <div style={{ backgroundColor: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4) var(--space-5)' }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontWeight: 'var(--weight-semibold)' }}>Total Pelanggan</div>
          <div className="pl-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', marginTop: 'var(--space-1)' }}>
            {stats.total} orang
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4) var(--space-5)' }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontWeight: 'var(--weight-semibold)' }}>Sedang Ada Cucian Aktif</div>
          <div className="pl-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)', marginTop: 'var(--space-1)' }}>
            {stats.withActive} pelanggan
          </div>
        </div>
        <div style={{ backgroundColor: 'var(--color-surface-elevated)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 'var(--space-4) var(--space-5)' }}>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontWeight: 'var(--weight-semibold)' }}>Punya Catatan Khusus</div>
          <div className="pl-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-accent-text)', marginTop: 'var(--space-1)' }}>
            {stats.withNotes} pelanggan
          </div>
        </div>
      </section>

      {toast ? (
        <div
          role="status"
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
            fontSize: 'var(--text-sm)',
          }}
        >
          <span>{toast}</span>
          <button type="button" className="pl-btn pl-btn-secondary pl-btn-sm" onClick={() => setToast('')}>
            Tutup
          </button>
        </div>
      ) : null}

      <div className="pl-main-grid">
        {/* DIRECTORY LIST */}
        <section
          data-node-id="pelanggan.directory"
          style={{
            backgroundColor: 'var(--color-surface-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div style={{ position: 'relative' }}>
              <label htmlFor={searchId} style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden' }}>
                Cari pelanggan
              </label>
              <iconify-icon
                icon="lucide:search"
                aria-hidden="true"
                style={{ position: 'absolute', left: 'var(--space-3)', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }}
              ></iconify-icon>
              <input
                id={searchId}
                type="search"
                className="pl-input"
                style={{ paddingLeft: 'var(--space-10)' }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama, nomor HP, atau catatan…"
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {[
                { id: 'semua', label: `Semua (${stats.total})` },
                { id: 'aktif', label: `Cucian Aktif (${stats.withActive})` },
                { id: 'catatan', label: `Ada Catatan (${stats.withNotes})` },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  className="pl-pill"
                  aria-pressed={filterMode === pill.id}
                  onClick={() => setFilterMode(pill.id)}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {filteredCustomers.length === 0 ? (
            <div style={{ padding: 'var(--space-10) var(--space-6)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)' }}>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                Tidak ada pelanggan yang cocok dengan pencarian Anda.
              </span>
              <button
                type="button"
                className="pl-btn pl-btn-secondary pl-btn-sm"
                onClick={() => {
                  setSearch('');
                  setFilterMode('semua');
                }}
              >
                Reset Pencarian
              </button>
            </div>
          ) : (
            <div>
              {filteredCustomers.map((cust) => (
                <button
                  key={cust.id}
                  type="button"
                  className="pl-row-btn"
                  aria-current={selectedCustomer && selectedCustomer.id === cust.id ? 'true' : undefined}
                  data-action={`view-customer-${cust.id}`}
                  onClick={() => setSelectedId(cust.id)}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', minWidth: 'var(--space-0)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text)' }}>{cust.name}</strong>
                      {cust.activeOrders > 0 ? (
                        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', padding: 'var(--space-0) var(--space-2)', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--color-success-soft)', color: 'var(--color-success-text)' }}>
                          {cust.activeOrders} aktif
                        </span>
                      ) : null}
                    </div>
                    <span className="pl-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                      {cust.phone}
                    </span>
                    {cust.notes ? (
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-accent-text)' }}>
                        Catatan: {cust.notes}
                      </span>
                    ) : null}
                  </div>

                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div className="pl-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                      {cust.totalOrders}× cuci
                    </div>
                    <div className="pl-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      {formatRupiah(cust.totalSpent)}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* CUSTOMER PROFILE DETAIL */}
        <aside className="pl-detail-sticky" aria-label="Detail pelanggan terpilih" data-node-id="pelanggan.detail">
          {selectedCustomer ? (
            <div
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
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
                    {selectedCustomer.name}
                  </h2>
                  <div className="pl-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-primary-text)', marginTop: 'var(--space-1)' }}>
                    {selectedCustomer.phone}
                  </div>
                </div>
                <button
                  type="button"
                  className="pl-btn pl-btn-secondary pl-btn-sm"
                  data-action="edit-selected-customer"
                  onClick={() => openEditDialog(selectedCustomer)}
                >
                  <iconify-icon icon="lucide:pencil" aria-hidden="true"></iconify-icon>
                  <span>Edit</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', paddingBlock: 'var(--space-4)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', fontSize: 'var(--text-sm)' }}>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Alamat</div>
                  <div style={{ color: 'var(--color-text)', marginTop: 'var(--space-1)' }}>
                    {selectedCustomer.address || 'Belum dicatat'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Catatan Preferensi Cucian</div>
                  <div style={{ marginTop: 'var(--space-1)', color: selectedCustomer.notes ? 'var(--color-accent-text)' : 'var(--color-text-muted)' }}>
                    {selectedCustomer.notes || 'Tidak ada catatan khusus'}
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', paddingTop: 'var(--space-2)' }}>
                  <span>Terdaftar sejak {selectedCustomer.joined}</span>
                  <span className="pl-tabular" style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                    Total {formatRupiah(selectedCustomer.totalSpent)}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <div style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)' }}>
                  Riwayat Pesanan Terakhir
                </div>
                {selectedCustomer.recentOrders.length === 0 ? (
                  <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    Pelanggan ini belum memiliki pesanan tercatat.
                  </p>
                ) : (
                  selectedCustomer.recentOrders.map((ord) => (
                    <a
                      key={ord.code}
                      href="#/pesanan"
                      style={{
                        textDecoration: 'none',
                        color: 'inherit',
                        backgroundColor: 'var(--color-bg)',
                        border: '1px solid var(--color-border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: 'var(--space-3)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 'var(--space-3)',
                      }}
                    >
                      <div>
                        <div className="pl-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-primary-text)' }}>
                          {ord.code}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-1)' }}>
                          {ord.service}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div className="pl-tabular" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>
                          {formatRupiah(ord.total)}
                        </div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                          {ord.status}
                        </div>
                      </div>
                    </a>
                  ))
                )}
              </div>

              <a href="#/cucian-baru" className="pl-btn pl-btn-primary" style={{ width: '100%' }} data-action="new-order-for-customer">
                <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
                <span>Catat Cucian untuk {selectedCustomer.name.split(' ')[0]}</span>
              </a>
            </div>
          ) : null}
        </aside>
      </div>

      {/* ADD / EDIT CUSTOMER DIALOG */}
      <dialog
        ref={dialogRef}
        className="pl-dialog"
        aria-labelledby="customer-dialog-title"
        data-node-id="pelanggan.dialog"
        onClose={() => setDialogOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          setDialogOpen(false);
        }}
      >
        <form onSubmit={handleSaveCustomer} style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h2 id="customer-dialog-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
            {editingId ? 'Edit Data Pelanggan' : 'Tambah Pelanggan Baru'}
          </h2>

          {formError ? (
            <div role="alert" style={{ backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-danger-text)', border: '1px solid var(--color-danger)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-xs)' }}>
              {formError}
            </div>
          ) : null}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <label htmlFor={fNameId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Nama Pelanggan *</label>
            <input id={fNameId} type="text" className="pl-input" value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="Contoh: Dewi Anggraini" required />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <label htmlFor={fPhoneId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Nomor HP *</label>
            <input id={fPhoneId} type="tel" className="pl-input" value={formPhone} onChange={(e) => setFormPhone(e.target.value)} placeholder="0812-xxxx-xxxx" required />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <label htmlFor={fAddrId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Alamat (Opsional)</label>
            <input id={fAddrId} type="text" className="pl-input" value={formAddress} onChange={(e) => setFormAddress(e.target.value)} placeholder="Jalan / kompleks / kamar kost" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <label htmlFor={fNotesId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Catatan Preferensi Cucian (Opsional)</label>
            <textarea id={fNotesId} rows={2} className="pl-textarea" value={formNotes} onChange={(e) => setFormNotes(e.target.value)} placeholder="Mis. Jangan pakai pewangi, lipat baju kerja" />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
            <button type="button" className="pl-btn pl-btn-secondary" onClick={() => setDialogOpen(false)}>Batal</button>
            <button type="submit" className="pl-btn pl-btn-primary" data-action="save-customer-dialog">Simpan Data</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
