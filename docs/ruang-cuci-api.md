# Ruang Cuci — Backend API Reference

Backend Ruang Cuci mengikuti pola starter ini: **Route Handlers (`src/app/api/**`) → Better Auth session & Origin check (`withApiSession`) → Zod validators (`src/validators/*`) → Server-only services (`src/services/*.service.ts`) → Drizzle ORM / PostgreSQL (`src/db/schema/*`)**.

Semua endpoint staff memerlukan cookie sesi Better Auth (`401 UNAUTHORIZED` jika belum login) dan header `Origin` sesuai `BETTER_AUTH_URL` untuk mutasi (`POST`, `PATCH`, `DELETE`). Semua response memakai `Cache-Control: private, no-store`.

## Pelanggan (`/api/customers`)

| Method   | Path                                       | Deskripsi                                                                           |
| -------- | ------------------------------------------ | ----------------------------------------------------------------------------------- |
| `GET`    | `/api/customers?search=&limit=20&offset=0` | Daftar pelanggan dengan pencarian nama/nomor HP (termasuk normalisasi `+62` / `08`) |
| `POST`   | `/api/customers`                           | Tambah pelanggan (`name`, `phone`, `address?`, `notes?`)                            |
| `GET`    | `/api/customers/:id`                       | Detail satu pelanggan                                                               |
| `PATCH`  | `/api/customers/:id`                       | Ubah sebagian data pelanggan                                                        |
| `DELETE` | `/api/customers/:id`                       | Hapus pelanggan (`409 CUSTOMER_IN_USE` jika sudah punya pesanan)                    |

## Layanan (`/api/services`)

| Method   | Path                                                | Deskripsi                                                              |
| -------- | --------------------------------------------------- | ---------------------------------------------------------------------- |
| `GET`    | `/api/services?isActive=&search=&limit=50&offset=0` | Daftar layanan laundry (`kg` / `pcs`)                                  |
| `POST`   | `/api/services`                                     | Tambah layanan (`name`, `unit`, `price`, `estimatedDays`, `isActive?`) |
| `GET`    | `/api/services/:id`                                 | Detail satu layanan                                                    |
| `PATCH`  | `/api/services/:id`                                 | Ubah layanan (termasuk aktif/nonaktif)                                 |
| `DELETE` | `/api/services/:id`                                 | Hapus layanan (`409 SERVICE_IN_USE` jika sudah dipakai di pesanan)     |

## Pesanan / Cucian (`/api/orders`)

| Method  | Path                                                                                                            | Deskripsi                                                                                                                                                                                                                              |
| ------- | --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`   | `/api/orders?scope=active\|history\|all&status=&paymentStatus=&customerId=&search=&from=&to=&limit=20&offset=0` | Daftar cucian beserta pelanggan, nomor invoice, dan item                                                                                                                                                                               |
| `POST`  | `/api/orders`                                                                                                   | Catat cucian baru (`customerId`, `items: [{ serviceId, qty }]`, `intakeDate?`, `estimatedDone?`, `notes?`). Total dihitung server-side dan otomatis membuat `order_items`, `order_status_history`, dan `invoices` dalam satu transaksi |
| `GET`   | `/api/orders/:id`                                                                                               | Detail lengkap pesanan: pelanggan, item, riwayat status, invoice, dan pembayaran                                                                                                                                                       |
| `PATCH` | `/api/orders/:id`                                                                                               | Ubah `estimatedDone` dan/atau `notes`                                                                                                                                                                                                  |
| `PATCH` | `/api/orders/:id/status`                                                                                        | Ubah status mengikuti alur `diterima → dicuci → dikeringkan → siap_diambil → sudah_diambil` (atau `dibatalkan` dari `diterima`/`dicuci`/`dikeringkan`). Mencatat riwayat status otomatis                                               |

## Invoice & Pembayaran (`/api/invoices`)

| Method  | Path                                                               | Deskripsi                                                                                                                                        |
| ------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`   | `/api/invoices?paymentStatus=&search=&from=&to=&limit=20&offset=0` | Daftar invoice                                                                                                                                   |
| `GET`   | `/api/invoices/:id`                                                | Detail invoice lengkap siap cetak (item, pelanggan, pembayaran, sisa tagihan, identitas outlet)                                                  |
| `PATCH` | `/api/invoices/:id`                                                | Tandai invoice `lunas` (wajib `method: "tunai" \| "transfer"`, opsional `paidAt`) atau kembalikan ke `belum_lunas`                               |
| `POST`  | `/api/invoices/:id/payments`                                       | Catat pembayaran (`method`, `amount?` default sisa tagihan, `paidAt?`). Sinkron otomatis ke status `lunas` di `invoices` dan `orders` saat lunas |

## Pelacakan Publik (`/api/tracking`)

| Method | Path            | Deskripsi                                                                                                                                                                                                                                        |
| ------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST` | `/api/tracking` | **Publik (tanpa login).** Body `{ code, phone }` (`code` menerima kode pesanan `LDY-...` atau nomor invoice `INV-...`). Mengembalikan status, estimasi selesai, item, riwayat status, tagihan, dan info outlet tanpa membuka PII pelanggan/staff |

## Dashboard, Laporan & Pengaturan Outlet

| Method  | Path                     | Deskripsi                                                                                                                                  |
| ------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET`   | `/api/dashboard/summary`                   | Ringkasan jumlah pesanan per status, total belum lunas, pesanan & pendapatan hari ini                                                      |
| `GET`   | `/api/dashboard/service-earnings?days=7`   | Tren pendapatan harian per layanan (`days`: `7`, `14`, atau `30`) berdasarkan pembayaran tercatat untuk grafik multi-garis di dashboard    |
| `GET`   | `/api/reports?from=&to=`                   | Laporan periode: jumlah pesanan (aktif/selesai/batal), total tagihan, total pendapatan per metode (`tunai`/`transfer`), dan rincian harian |
| `GET`   | `/api/outlet-settings`   | Ambil identitas outlet untuk invoice                                                                                                       |
| `PATCH` | `/api/outlet-settings`   | Perbarui `name`, `address`, `phone`, dan `invoiceFooter`                                                                                   |
