# Ruang Cuci

React app exported from DesainPakeAI.

```bash
npm install
npm run dev
```

Pages (hash routes):
- `#/` Landing Page (`src/pages/landing.page.jsx`)
- `#/login` Login Staff (`src/pages/login.page.jsx`)
- `#/lacak` Lacak Pesanan Pelanggan (`src/pages/lacak.page.jsx`)
- `#/dashboard` Dashboard Cucian Masuk (`src/pages/dashboard.page.jsx`)
- `#/cucian-baru` Catat Cucian Baru (`src/pages/cucian-baru.page.jsx`)
- `#/pesanan` Detail Pesanan & Invoice (`src/pages/pesanan.page.jsx`)
- `#/pelanggan` Data Pelanggan (`src/pages/pelanggan.page.jsx`)
- `#/layanan` Layanan & Tarif (`src/pages/layanan.page.jsx`)
- `#/laporan` Riwayat & Laporan (`src/pages/laporan.page.jsx`)
- `#/pengaturan` Pengaturan Outlet (`src/pages/pengaturan.page.jsx`)

Each page, layout and component is a plain React module in `src/`. A module's
`export const css` and `export const fonts` are installed by `src/main.jsx`; page css is
scoped to its page. Colors, spacing and type come from the tokens in `src/styles/`.
Icons use the `<iconify-icon>` element loaded in `index.html`.
