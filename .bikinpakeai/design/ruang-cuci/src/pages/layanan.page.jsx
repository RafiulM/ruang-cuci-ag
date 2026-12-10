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

.ly-tabular {
  font-variant-numeric: tabular-nums;
}

.ly-header-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.ly-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
}

.ly-card {
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: var(--space-4);
  transition: border-color 150ms ease;
}

.ly-card:hover {
  border-color: var(--color-primary);
}

.ly-card[data-inactive="true"] {
  background-color: var(--color-surface);
  opacity: 0.82;
}

.ly-btn {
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
  cursor: pointer;
  border: 1px solid var(--color-border-strong);
  white-space: nowrap;
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
}

.ly-btn-primary {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.ly-btn-primary:hover {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.ly-btn-secondary {
  background-color: var(--color-surface-elevated);
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.ly-btn-secondary:hover {
  background-color: var(--color-surface);
  border-color: var(--color-text-secondary);
}

.ly-btn-sm {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
}

.ly-pill {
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

.ly-pill:hover {
  border-color: var(--color-primary);
  color: var(--color-text);
}

.ly-pill[aria-pressed="true"] {
  background-color: var(--color-primary);
  border-color: var(--color-primary);
  color: var(--color-text-inverse);
  font-weight: var(--weight-semibold);
}

.ly-input,
.ly-select {
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  font-size: var(--text-sm);
  line-height: var(--leading-normal);
}

.ly-input:focus,
.ly-select:focus {
  border-color: var(--color-primary);
  background-color: var(--color-surface-elevated);
}

.ly-two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
}

.ly-dialog {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  padding: var(--space-0);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  width: min(480px, calc(100vw - var(--space-8)));
  box-shadow: 0 24px 48px color-mix(in srgb, var(--color-ink) 22%, transparent);
}

.ly-dialog::backdrop {
  background-color: color-mix(in srgb, var(--color-ink) 52%, transparent);
  backdrop-filter: blur(2px);
}

.ly-btn:focus-visible,
.ly-pill:focus-visible,
.ly-input:focus-visible,
.ly-select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

@media (max-width: 820px) {
  .ly-grid,
  .ly-two-col {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  .ly-card,
  .ly-btn,
  .ly-pill {
    transition: none;
  }
}
`;

const INITIAL_SERVICES = [
  {
    id: 'svc-1',
    name: 'Cuci Kering Setrika',
    unit: 'kg',
    price: 8000,
    estimatedDays: 2,
    isActive: true,
    usageMonth: 86,
    desc: 'Layanan reguler kiloan lengkap: cuci, kering mesin, setrika uap, dan lipat rapi.',
  },
  {
    id: 'svc-2',
    name: 'Cuci Setrika Express',
    unit: 'kg',
    price: 12000,
    estimatedDays: 1,
    isActive: true,
    usageMonth: 34,
    desc: 'Prioritas pengerjaan selesai dalam 24 jam untuk pakaian harian dan baju kerja.',
  },
  {
    id: 'svc-3',
    name: 'Cuci Lipat Reguler',
    unit: 'kg',
    price: 6000,
    estimatedDays: 2,
    isActive: true,
    usageMonth: 41,
    desc: 'Cuci bersih, pengeringan penuh, dan pelipatan rapi tanpa setrika.',
  },
  {
    id: 'svc-4',
    name: 'Bed Cover Besar',
    unit: 'pcs',
    price: 25000,
    estimatedDays: 3,
    isActive: true,
    usageMonth: 19,
    desc: 'Pencucian khusus ukuran queen/king dengan pengeringan higienis.',
  },
  {
    id: 'svc-5',
    name: 'Cuci Sepatu Kanvas',
    unit: 'pcs',
    price: 30000,
    estimatedDays: 3,
    isActive: true,
    usageMonth: 12,
    desc: 'Deep cleaning sol dan bahan kain, pengeringan alami agar bentuk terjaga.',
  },
  {
    id: 'svc-6',
    name: 'Setrika Saja',
    unit: 'kg',
    price: 5000,
    estimatedDays: 1,
    isActive: false,
    usageMonth: 4,
    desc: 'Khusus pakaian yang sudah dicuci sendiri oleh pelanggan (sedang dinonaktifkan).',
  },
];

function formatRupiah(amount) {
  return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
}

export default function Page() {
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [filter, setFilter] = useState('semua');
  const [toast, setToast] = useState('');

  // Modal state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [unitInput, setUnitInput] = useState('kg');
  const [priceInput, setPriceInput] = useState('8000');
  const [daysInput, setDaysInput] = useState('2');
  const [activeInput, setActiveInput] = useState(true);
  const [formError, setFormError] = useState('');

  const dialogRef = useRef(null);
  const nameId = useId();
  const unitId = useId();
  const priceId = useId();
  const daysId = useId();
  const activeId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (dialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!dialogOpen && dialog.open) {
      dialog.close();
    }
  }, [dialogOpen]);

  const filteredServices = useMemo(() => {
    return services.filter((svc) => {
      if (filter === 'aktif') return svc.isActive;
      if (filter === 'nonaktif') return !svc.isActive;
      if (filter === 'kg') return svc.unit === 'kg';
      if (filter === 'pcs') return svc.unit === 'pcs';
      return true;
    });
  }, [services, filter]);

  function openAddDialog() {
    setEditingId(null);
    setNameInput('');
    setUnitInput('kg');
    setPriceInput('8000');
    setDaysInput('2');
    setActiveInput(true);
    setFormError('');
    setDialogOpen(true);
  }

  function openEditDialog(svc) {
    setEditingId(svc.id);
    setNameInput(svc.name);
    setUnitInput(svc.unit);
    setPriceInput(String(svc.price));
    setDaysInput(String(svc.estimatedDays));
    setActiveInput(svc.isActive);
    setFormError('');
    setDialogOpen(true);
  }

  function handleToggleActive(svc) {
    const nextState = !svc.isActive;
    setServices((prev) =>
      prev.map((item) => (item.id === svc.id ? { ...item, isActive: nextState } : item))
    );
    setToast(`Layanan "${svc.name}" ${nextState ? 'diaktifkan kembali' : 'dinonaktifkan dari form pesanan baru'}.`);
  }

  function handleSaveService(event) {
    event.preventDefault();
    const parsedPrice = parseInt(priceInput, 10);
    const parsedDays = parseInt(daysInput, 10);
    if (!nameInput.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0 || !Number.isFinite(parsedDays) || parsedDays <= 0) {
      setFormError('Lengkapi nama layanan, harga (> 0), dan estimasi hari (>= 1).');
      return;
    }

    if (editingId) {
      setServices((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: nameInput.trim(),
                unit: unitInput,
                price: parsedPrice,
                estimatedDays: parsedDays,
                isActive: activeInput,
              }
            : item
        )
      );
      setToast(`Tarif layanan "${nameInput.trim()}" berhasil diperbarui.`);
    } else {
      const created = {
        id: `svc-${Date.now()}`,
        name: nameInput.trim(),
        unit: unitInput,
        price: parsedPrice,
        estimatedDays: parsedDays,
        isActive: activeInput,
        usageMonth: 0,
        desc: `Layanan ${unitInput === 'kg' ? 'kiloan' : 'satuan'} dengan estimasi selesai ${parsedDays} hari.`,
      };
      setServices((prev) => [created, ...prev]);
      setToast(`Layanan baru "${created.name}" berhasil ditambahkan.`);
    }
    setDialogOpen(false);
  }

  return (
    <div data-node-id="layanan.root">
      <div className="ly-header-row" data-node-id="layanan.header">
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
            Katalog Layanan &amp; Tarif
          </h1>
          <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Tarif yang aktif otomatis dipakai untuk perhitungan total saat mencatat cucian baru; perubahan harga tidak mengubah nota lama.
          </p>
        </div>

        <button type="button" className="ly-btn ly-btn-primary" data-action="add-service" onClick={openAddDialog}>
          <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
          <span>Tambah Layanan</span>
        </button>
      </div>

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
          <button type="button" className="ly-btn ly-btn-secondary ly-btn-sm" onClick={() => setToast('')}>
            Tutup
          </button>
        </div>
      ) : null}

      {/* FILTERS */}
      <div
        data-node-id="layanan.filters"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-3)',
          marginBottom: 'var(--space-5)',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }} role="group" aria-label="Filter layanan">
          {[
            { id: 'semua', label: `Semua (${services.length})` },
            { id: 'aktif', label: `Aktif (${services.filter((s) => s.isActive).length})` },
            { id: 'nonaktif', label: `Nonaktif (${services.filter((s) => !s.isActive).length})` },
            { id: 'kg', label: 'Kiloan (kg)' },
            { id: 'pcs', label: 'Satuan (pcs)' },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              className="ly-pill"
              aria-pressed={filter === pill.id}
              onClick={() => setFilter(pill.id)}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* SERVICE CARDS */}
      <section className="ly-grid" aria-label="Daftar layanan" data-node-id="layanan.grid">
        {filteredServices.map((svc) => (
          <article key={svc.id} className="ly-card" data-inactive={svc.isActive ? 'false' : 'true'}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-3)' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
                    {svc.name}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-1)', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: 'var(--text-xs)',
                        fontWeight: 'var(--weight-semibold)',
                        padding: 'var(--space-0) var(--space-2)',
                        borderRadius: 'var(--radius-xs)',
                        backgroundColor: 'var(--color-primary-soft)',
                        color: 'var(--color-primary-text)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      Satuan: {svc.unit}
                    </span>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                      Estimasi {svc.estimatedDays} hari
                    </span>
                  </div>
                </div>

                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-semibold)',
                    padding: 'var(--space-1) var(--space-3)',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: svc.isActive ? 'var(--color-success-soft)' : 'var(--color-surface-subtle)',
                    color: svc.isActive ? 'var(--color-success-text)' : 'var(--color-text-muted)',
                  }}
                >
                  {svc.isActive ? 'Aktif' : 'Nonaktif'}
                </span>
              </div>

              <p style={{ margin: 'var(--space-0)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 'var(--leading-normal)' }}>
                {svc.desc}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-3)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--color-border)' }}>
              <div>
                <div className="ly-tabular" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
                  {formatRupiah(svc.price)}
                  <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-regular)', color: 'var(--color-text-muted)' }}>
                    {' '}/ {svc.unit}
                  </span>
                </div>
                <div className="ly-tabular" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                  Dipakai {svc.usageMonth}× bulan ini
                </div>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button
                  type="button"
                  className="ly-btn ly-btn-secondary ly-btn-sm"
                  data-action={`edit-service-${svc.id}`}
                  onClick={() => openEditDialog(svc)}
                >
                  <iconify-icon icon="lucide:pencil" aria-hidden="true"></iconify-icon>
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="ly-btn ly-btn-secondary ly-btn-sm"
                  data-action={`toggle-service-${svc.id}`}
                  onClick={() => handleToggleActive(svc)}
                >
                  {svc.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* ADD / EDIT SERVICE DIALOG */}
      <dialog
        ref={dialogRef}
        className="ly-dialog"
        aria-labelledby="service-dialog-title"
        data-node-id="layanan.dialog"
        onClose={() => setDialogOpen(false)}
        onCancel={(e) => {
          e.preventDefault();
          setDialogOpen(false);
        }}
      >
        <form onSubmit={handleSaveService} style={{ padding: 'var(--space-6)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <h2 id="service-dialog-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-semibold)', margin: 'var(--space-0)' }}>
            {editingId ? 'Edit Layanan & Tarif' : 'Tambah Layanan Baru'}
          </h2>

          {formError ? (
            <div role="alert" style={{ backgroundColor: 'var(--color-danger-soft)', color: 'var(--color-danger-text)', border: '1px solid var(--color-danger)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-xs)' }}>
              {formError}
            </div>
          ) : null}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <label htmlFor={nameId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Nama Layanan *</label>
            <input id={nameId} type="text" className="ly-input" value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Mis. Cuci Selimut Tebal" required />
          </div>

          <div className="ly-two-col">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <label htmlFor={unitId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Satuan *</label>
              <select id={unitId} className="ly-select" value={unitInput} onChange={(e) => setUnitInput(e.target.value)}>
                <option value="kg">Kilogram (kg)</option>
                <option value="pcs">Satuan (pcs)</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <label htmlFor={daysId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Estimasi Hari *</label>
              <input id={daysId} type="number" min="1" max="14" className="ly-input ly-tabular" style={{ fontFamily: 'var(--font-mono)' }} value={daysInput} onChange={(e) => setDaysInput(e.target.value)} required />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
            <label htmlFor={priceId} style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)' }}>Harga per Satuan (Rupiah) *</label>
            <input id={priceId} type="number" min="1000" step="500" className="ly-input ly-tabular" style={{ fontFamily: 'var(--font-mono)' }} value={priceInput} onChange={(e) => setPriceInput(e.target.value)} required />
          </div>

          <label htmlFor={activeId} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', cursor: 'pointer' }}>
            <input id={activeId} type="checkbox" checked={activeInput} onChange={(e) => setActiveInput(e.target.checked)} style={{ accentColor: 'var(--color-primary)' }} />
            <span>Tampilkan layanan ini pada form pencatatan cucian baru</span>
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-2)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-border)' }}>
            <button type="button" className="ly-btn ly-btn-secondary" onClick={() => setDialogOpen(false)}>Batal</button>
            <button type="submit" className="ly-btn ly-btn-primary" data-action="save-service-dialog">Simpan Layanan</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
