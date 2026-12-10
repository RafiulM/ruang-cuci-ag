import { useState, useEffect } from 'react';

export const fonts = [
  'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
];

export const geometry = {};

export const css = `
.staff-shell-root {
  display: flex;
  min-height: 100vh;
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: var(--font-sans);
  box-sizing: border-box;
  overflow-x: clip;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.staff-shell-root *,
.staff-shell-root *::before,
.staff-shell-root *::after {
  box-sizing: border-box;
}

.staff-shell-root ::selection {
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
}

.staff-shell-sidebar {
  width: 260px;
  flex-shrink: 0;
  background-color: var(--color-surface);
  border-right: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: sticky;
  top: var(--space-0);
  height: 100vh;
  overflow-y: auto;
  padding: var(--space-5) var(--space-4);
  gap: var(--space-6);
}

.staff-shell-brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  text-decoration: none;
  color: var(--color-text);
  border-radius: var(--radius-sm);
  padding: var(--space-1);
  transition: opacity 160ms ease;
}

.staff-shell-brand:hover {
  opacity: 0.86;
}

.staff-shell-brand:focus-visible,
.staff-shell-cta:focus-visible,
.staff-shell-nav-link:focus-visible,
.staff-shell-util-link:focus-visible,
.staff-shell-logout:focus-visible,
.staff-shell-mobile-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.staff-shell-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  border: 1px solid var(--color-primary);
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  text-decoration: none;
  box-shadow: 0 2px 8px color-mix(in srgb, var(--color-primary) 22%, transparent);
  transition: background-color 180ms ease, border-color 180ms ease, transform 180ms ease;
}

.staff-shell-cta:hover {
  background-color: var(--color-primary-hover);
  border-color: var(--color-primary-hover);
}

.staff-shell-cta:active {
  transform: translateY(1px);
}

.staff-shell-nav-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.staff-shell-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  border: 1px solid color-mix(in srgb, var(--color-surface) 0%, transparent);
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}

.staff-shell-nav-link:hover {
  background-color: var(--color-surface-subtle);
  color: var(--color-text);
}

.staff-shell-nav-link[aria-current="page"] {
  background-color: var(--color-primary-soft);
  color: var(--color-primary-text);
  border-color: color-mix(in srgb, var(--color-primary) 28%, transparent);
  font-weight: var(--weight-semibold);
}

.staff-shell-nav-badge {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  padding: var(--space-0) var(--space-2);
  border-radius: var(--radius-pill);
  background-color: var(--color-surface-elevated);
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
  line-height: var(--leading-normal);
}

.staff-shell-nav-link[aria-current="page"] .staff-shell-nav-badge {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  border-color: var(--color-primary);
}

.staff-shell-util-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  background-color: var(--color-surface-elevated);
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  transition: border-color 150ms ease, color 150ms ease, background-color 150ms ease;
}

.staff-shell-util-link:hover {
  border-color: var(--color-primary);
  color: var(--color-primary-text);
  background-color: var(--color-primary-soft);
}

.staff-shell-logout {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--space-8);
  height: var(--space-8);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background-color: var(--color-surface-elevated);
  color: var(--color-text-secondary);
  text-decoration: none;
  flex-shrink: 0;
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;
}

.staff-shell-logout:hover {
  background-color: var(--color-danger-soft);
  color: var(--color-danger-text);
  border-color: var(--color-danger);
}

.staff-shell-main-col {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.staff-shell-mobile-bar {
  display: none;
  position: sticky;
  top: var(--space-0);
  z-index: 40;
  background-color: color-mix(in srgb, var(--color-bg) 94%, transparent);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--color-border);
  padding: var(--space-3) var(--space-4);
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.staff-shell-mobile-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--space-10);
  height: var(--space-10);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-surface-elevated);
  color: var(--color-text);
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.staff-shell-mobile-btn:hover {
  background-color: var(--color-surface);
  border-color: var(--color-primary);
}

.staff-shell-mobile-drawer {
  display: none;
  border-bottom: 1px solid var(--color-border);
  background-color: var(--color-surface);
  padding: var(--space-4);
}

.staff-shell-mobile-drawer[data-open="true"] {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.staff-shell-content {
  flex: 1;
  width: 100%;
  max-width: var(--container-max);
  margin-inline: auto;
  padding: var(--space-8) var(--space-8) var(--space-12);
}

@media (max-width: 1024px) {
  .staff-shell-sidebar {
    display: none;
  }

  .staff-shell-mobile-bar {
    display: flex;
  }

  .staff-shell-content {
    padding: var(--space-6) var(--space-5) var(--space-10);
  }
}

@media (max-width: 640px) {
  .staff-shell-content {
    padding: var(--space-5) var(--space-4) var(--space-10);
  }
}

@media (prefers-reduced-motion: reduce) {
  .staff-shell-brand,
  .staff-shell-cta,
  .staff-shell-nav-link,
  .staff-shell-util-link,
  .staff-shell-logout,
  .staff-shell-mobile-btn {
    transition: none;
  }
}
`;

const NAV_GROUPS = [
  {
    id: 'operasional',
    label: 'Operasional',
    items: [
      { id: 'dashboard', label: 'Dashboard Cucian', route: '/dashboard', icon: 'lucide:layout-list', badge: '6' },
      { id: 'cucian-baru', label: 'Catat Cucian Baru', route: '/cucian-baru', icon: 'lucide:plus-circle' },
      { id: 'pesanan', label: 'Detail & Invoice', route: '/pesanan', icon: 'lucide:receipt-text' },
    ],
  },
  {
    id: 'master',
    label: 'Master Data',
    items: [
      { id: 'pelanggan', label: 'Pelanggan', route: '/pelanggan', icon: 'lucide:users' },
      { id: 'layanan', label: 'Layanan & Tarif', route: '/layanan', icon: 'lucide:sparkles' },
    ],
  },
  {
    id: 'manajemen',
    label: 'Manajemen Outlet',
    items: [
      { id: 'laporan', label: 'Riwayat & Laporan', route: '/laporan', icon: 'lucide:bar-chart-3' },
      { id: 'pengaturan', label: 'Pengaturan Outlet', route: '/pengaturan', icon: 'lucide:store' },
    ],
  },
];

function StaffBrandMark() {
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

export default function Layout({ children, title, route, pageId }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const normalizedRoute = route
    ? route.startsWith('/')
      ? route
      : `/${route}`
    : `/${pageId || 'dashboard'}`;

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  function renderNavLinks(onNavigate) {
    return (
      <nav
        aria-label="Navigasi utama staff"
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="staff-shell-nav-group">
            <div
              style={{
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--weight-semibold)',
                color: 'var(--color-text-muted)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wide)',
                paddingInline: 'var(--space-3)',
                marginBottom: 'var(--space-1)',
              }}
            >
              {group.label}
            </div>
            {group.items.map((item) => {
              const isCurrent =
                normalizedRoute === item.route ||
                (pageId && pageId === item.id);
              return (
                <a
                  key={item.id}
                  href={`#${item.route}`}
                  className="staff-shell-nav-link"
                  aria-current={isCurrent ? 'page' : undefined}
                  data-action={`nav-${item.id}`}
                  onClick={onNavigate}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-3)', minWidth: 'var(--space-0)' }}>
                    <iconify-icon icon={item.icon} aria-hidden="true" style={{ fontSize: 'var(--text-base)', flexShrink: 0 }}></iconify-icon>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </span>
                  </span>
                  {item.badge ? (
                    <span className="staff-shell-nav-badge">{item.badge}</span>
                  ) : null}
                </a>
              );
            })}
          </div>
        ))}
      </nav>
    );
  }

  return (
    <div className="staff-shell-root" data-node-id="staff-shell.root">
      {/* DESKTOP SIDEBAR */}
      <aside className="staff-shell-sidebar" data-node-id="staff-shell.sidebar">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <a
              href="#/"
              className="staff-shell-brand"
              data-node-id="staff-shell.brand"
              aria-label="Ruang Cuci — Kembali ke beranda"
            >
              <StaffBrandMark />
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 'var(--space-0)' }}>
                <span
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-lg)',
                    fontWeight: 'var(--weight-semibold)',
                    lineHeight: 'var(--leading-tight)',
                  }}
                >
                  Ruang Cuci
                </span>
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    lineHeight: 'var(--leading-snug)',
                  }}
                >
                  Outlet Melati • 1 Meja Kasir
                </span>
              </div>
            </a>

            <a
              href="#/cucian-baru"
              className="staff-shell-cta"
              data-action="sidebar-new-order"
            >
              <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
              <span>Cucian Baru</span>
            </a>
          </div>

          {renderNavLinks(undefined)}
        </div>

        <div
          data-node-id="staff-shell.footer"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
            paddingTop: 'var(--space-4)',
            borderTop: '1px solid var(--color-border)',
          }}
        >
          <a
            href="#/lacak"
            className="staff-shell-util-link"
            data-action="open-public-tracker"
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <iconify-icon icon="lucide:search" aria-hidden="true"></iconify-icon>
              <span>Halaman Lacak Pelanggan</span>
            </span>
            <iconify-icon icon="lucide:arrow-up-right" aria-hidden="true"></iconify-icon>
          </a>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-3)',
              padding: 'var(--space-2)',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-bg)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', minWidth: 'var(--space-0)' }}>
              <div
                aria-hidden="true"
                style={{
                  width: 'var(--space-8)',
                  height: 'var(--space-8)',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: 'var(--color-ink)',
                  color: 'var(--color-text-inverse)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-semibold)',
                  flexShrink: 0,
                }}
              >
                DK
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 'var(--space-0)' }}>
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-semibold)',
                    color: 'var(--color-text)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Dina Kartika
                </span>
                <span
                  style={{
                    fontSize: 'var(--text-xs)',
                    color: 'var(--color-text-muted)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Staff Kasir
                </span>
              </div>
            </div>

            <a
              href="#/login"
              className="staff-shell-logout"
              aria-label="Keluar dari akun staff"
              title="Keluar"
              data-action="staff-logout"
            >
              <iconify-icon icon="lucide:log-out" aria-hidden="true"></iconify-icon>
            </a>
          </div>
        </div>
      </aside>

      {/* MAIN COLUMN */}
      <div className="staff-shell-main-col">
        {/* MOBILE TOP BAR */}
        <header className="staff-shell-mobile-bar" data-node-id="staff-shell.mobile-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', minWidth: 'var(--space-0)' }}>
            <a href="#/dashboard" className="staff-shell-brand" aria-label="Ruang Cuci Dashboard">
              <StaffBrandMark />
            </a>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 'var(--space-0)' }}>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-base)',
                  fontWeight: 'var(--weight-semibold)',
                  lineHeight: 'var(--leading-tight)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {title || 'Ruang Cuci'}
              </span>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                Ruang Cuci • Outlet Melati
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <a
              href="#/cucian-baru"
              className="staff-shell-cta"
              style={{ width: 'auto', padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-xs)' }}
              data-action="mobile-new-order"
            >
              <iconify-icon icon="lucide:plus" aria-hidden="true"></iconify-icon>
              <span>Baru</span>
            </a>
            <button
              type="button"
              className="staff-shell-mobile-btn"
              aria-label={mobileMenuOpen ? 'Tutup menu staff' : 'Buka menu staff'}
              aria-expanded={mobileMenuOpen}
              aria-controls="staff-shell-mobile-nav"
              data-action="toggle-staff-mobile-menu"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
            >
              <iconify-icon icon={mobileMenuOpen ? 'lucide:x' : 'lucide:menu'} aria-hidden="true"></iconify-icon>
            </button>
          </div>
        </header>

        {/* MOBILE DRAWER */}
        <div
          id="staff-shell-mobile-nav"
          className="staff-shell-mobile-drawer"
          data-open={mobileMenuOpen ? 'true' : 'false'}
          data-node-id="staff-shell.mobile-drawer"
        >
          {renderNavLinks(() => setMobileMenuOpen(false))}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-3)',
              paddingTop: 'var(--space-3)',
              borderTop: '1px solid var(--color-border)',
            }}
          >
            <a
              href="#/lacak"
              className="staff-shell-util-link"
              style={{ flex: 1 }}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>Halaman Lacak Pelanggan</span>
              <iconify-icon icon="lucide:arrow-up-right" aria-hidden="true"></iconify-icon>
            </a>
            <a
              href="#/login"
              className="staff-shell-logout"
              aria-label="Keluar dari akun staff"
              onClick={() => setMobileMenuOpen(false)}
            >
              <iconify-icon icon="lucide:log-out" aria-hidden="true"></iconify-icon>
            </a>
          </div>
        </div>

        {/* PAGE CONTENT */}
        <main className="staff-shell-content" data-node-id="staff-shell.content">
          {children}
        </main>
      </div>
    </div>
  );
}
