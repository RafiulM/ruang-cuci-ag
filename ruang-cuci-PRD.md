# PRD — Project Requirements Document

## 1. Overview

**Masalah yang diselesaikan**
Laundry kiloan rumahan biasanya mencatat pesanan di buku atau nota kertas. Akibatnya sering muncul masalah:
- Staff lupa status cucian mana yang masih dicuci dan mana yang sudah siap diambil.
- Pelanggan harus menelepon atau datang untuk bertanya "cucian saya sudah selesai belum?".
- Total tagihan sering salah hitung karena dihitung manual berdasarkan kiloan.
- Nota hilang, sehingga riwayat transaksi pelanggan tidak terlacak.

**Tujuan utama aplikasi**
Membuat satu aplikasi sederhana yang dipakai staff untuk:
1. Mencatat cucian masuk beserta jenis layanan, berat, dan total harga.
2. Mengubah status cucian tahap demi tahap sampai selesai.
3. Menerbitkan invoice/tagihan yang rapi dan mencatat apakah sudah lunas atau belum.

Dan dipakai pelanggan untuk:
4. Melihat sendiri status cucian dan tagihannya lewat halaman khusus, tanpa perlu bertanya ke staff.

**Target pengguna versi pertama**
Satu outlet laundry kiloan rumahan, dikelola oleh satu staff/admin. Pembayaran masih dilakukan di tempat (tunai/transfer manual), aplikasi hanya mencatat status **lunas / belum lunas**.

---

## 2. Requirements

**Persyaratan fungsional**
- Staff dapat login ke dashboard dengan email dan kata sandi.
- Staff dapat melihat daftar semua cucian masuk beserta statusnya begitu membuka aplikasi (ini yang paling penting).
- Staff dapat menambah pelanggan baru dan memilih pelanggan lama saat mencatat cucian.
- Staff dapat mencatat cucian baru: pilih layanan, isi berat/jumlah, hitung total otomatis, tentukan estimasi selesai.
- Staff dapat mengubah status cucian, dan setiap perubahan tercatat riwayatnya (siapa, kapan).
- Sistem membuat nomor invoice otomatis per pesanan.
- Staff dapat menandai invoice sebagai **lunas** atau **belum lunas**.
- Pelanggan dapat membuka halaman pelacakan, memasukkan kode pesanan (atau nomor invoice) + nomor HP, lalu melihat status dan total tagihannya.
- Pelanggan tidak dapat mengubah data apa pun (hanya melihat).

**Persyaratan non-fungsional**
- Antarmuka sederhana dan cepat dipakai di HP maupun laptop (staff sering di depan meja, kadang sambil berdiri).
- Halaman pelacakan pelanggan harus bisa dibuka tanpa akun/login.
- Kode pesanan harus sulit ditebak agar data pelanggan lain tidak bocor.
- Data pelanggan (nama, nomor HP) hanya dapat dilihat oleh staff yang login.
- Aplikasi tetap ringan dan murah dijalankan untuk satu outlet.

**Di luar cakupan versi pertama**
- Pembayaran online / payment gateway.
- Multi-outlet dan multi-cabang.
- Notifikasi otomatis WhatsApp/SMS.
- Aplikasi mobile native.
- Program membership/poin loyalitas.

---

## 3. Core Features

**Fase 1 — Inti (wajib ada)**

1. **Login Staff**
   Satu akun staff untuk masuk ke dashboard. Halaman pelanggan tetap bisa diakses tanpa login.

2. **Dashboard Daftar Cucian Masuk**
   Tampilan utama berupa tabel/kartu berisi semua pesanan aktif: nama pelanggan, kode pesanan, layanan, berat, total, status, dan estimasi selesai. Dilengkapi filter cepat per status (mis. "Sedang Dicuci", "Siap Diambil") dan kotak pencarian nama/kode.

3. **Pencatatan Cucian Baru**
   Form sederhana: pilih/tambah pelanggan → pilih layanan & harga → isi berat atau jumlah → sistem menghitung total otomatis → tentukan estimasi selesai → simpan. Sistem menghasilkan kode pesanan unik.

4. **Manajemen Status Cucian**
   Status mengikuti alur: **Diterima → Dicuci → Dikeringkan/Disetrika → Siap Diambil → Sudah Diambil**. Staff mengubah status dengan satu klik, dan setiap perubahan tersimpan di riwayat status (beserta waktu).

5. **Invoice Otomatis**
   Setiap pesanan otomatis punya invoice berisi rincian item, total, status pembayaran, dan identitas outlet. Invoice bisa dilihat staff dan dicetak/dibagikan (PDF atau cetak browser).

6. **Pencatatan Pembayaran (Lunas / Belum)**
   Staff menandai invoice lunas saat pelanggan membayar di tempat, beserta metode pembayaran (tunai/transfer) dan tanggal bayar. Total belum lunas bisa dilihat ringkas di dashboard.

7. **Halaman Lacak Pesanan untuk Pelanggan**
   Halaman publik sederhana: pelanggan memasukkan kode pesanan + nomor HP, lalu melihat status terkini, estimasi selesai, rincian cucian, dan total tagihan serta status lunas/belum.

8. **Data Pelanggan & Layanan**
   Daftar pelanggan (nama, nomor HP, alamat opsional, catatan) dan daftar layanan (mis. Cuci Kering setrika per kg, Cuci Setrika Express per kg, Bed Cover per pcs) beserta harga dan estimasi hari.

**Fase 2 — Penyempurnaan (setelah Fase 1 stabil)**

9. **Riwayat & Laporan Sederhana**
   Daftar pesanan selesai per periode, total pendapatan, dan jumlah pesanan — untuk melihat performa harian/bulanan.

10. **Pengaturan Outlet**
    Nama outlet, alamat, nomor telepon, dan catatan kaki invoice yang bisa diubah staff.

---

## 4. User Flow

**A. Alur Staff — Mencatat Cucian Baru**
1. Staff membuka aplikasi dan login.
2. Langsung melihat dashboard berisi daftar cucian masuk beserta statusnya.
3. Staff klik **"Cucian Baru"**.
4. Staff memilih pelanggan lama atau menambah pelanggan baru (nama + nomor HP).
5. Staff memilih layanan, mengisi berat (misal 3,5 kg), sistem menghitung total otomatis.
6. Staff menetapkan estimasi selesai, lalu simpan.
7. Sistem membuat kode pesanan + invoice, dan pesanan muncul di dashboard dengan status **Diterima**.
8. Staff memberi tahu pelanggan kode pesanan (atau membagikan link invoice).

**B. Alur Staff — Memperbarui Status**
1. Cucian selesai dicuci → staff membuka pesanan di dashboard.
2. Staff mengubah status menjadi **Dikeringkan/Disetrika**.
3. Setelah selesai → status diubah ke **Siap Diambil**.
4. Pelanggan datang, membayar → staff menandai invoice **Lunas** dan status menjadi **Sudah Diambil**.
5. Pesanan pindah dari daftar aktif ke riwayat.

**C. Alur Pelanggan — Melacak Cucian**
1. Pelanggan membuka link halaman lacak pesanan.
2. Memasukkan kode pesanan + nomor HP yang dipakai saat mencuci.
3. Sistem menampilkan status terkini (mis. "Siap Diambil"), estimasi selesai, rincian cucian, dan total tagihan (lunas/belum).
4. Pelanggan datang mengambil cucian sesuai status.

---

## 5. Architecture

**Gambaran sistem**
Aplikasi terdiri dari satu aplikasi web (Next.js) dengan dua area:
- **Area Staff** (`/dashboard`) — dilindungi login (Better Auth), berisi CRUD pesanan, pelanggan, layanan, invoice, dan pembayaran.
- **Area Pelanggan** (`/lacak`) — halaman publik read-only, mengakses data lewat endpoint khusus yang memvalidasi kode pesanan + nomor HP.

Semua permintaan data masuk ke Route Handler / Server Action, lalu ke lapisan database lewat Drizzle ORM. Database utama **PostgreSQL**, dipakai sama baik saat pengembangan di komputer lokal maupun saat aplikasi sudah dipakai sehari-hari di outlet. Tidak ada perbedaan jenis database antar tahap, jadi tidak ada kejutan saat aplikasi naik ke production.

```mermaid
sequenceDiagram
    autonumber
    actor Staff
    actor Pelanggan
    participant Web as Aplikasi Web (Next.js)
    participant Auth as Better Auth
    participant API as Server Action / Route Handler
    participant DB as Database (PostgreSQL)

    Staff->>Web: Buka /dashboard
    Web->>Auth: Cek sesi login
    Auth-->>Web: Sesi valid (role: staff)
    Web->>API: Ambil daftar pesanan aktif
    API->>DB: SELECT orders + customers (status aktif)
    DB-->>API: Data pesanan
    API-->>Web: JSON daftar pesanan
    Web-->>Staff: Tampilkan dashboard + status

    Staff->>Web: Input cucian baru (pelanggan, layanan, berat)
    Web->>API: Simpan pesanan + invoice
    API->>DB: INSERT order, order_items, invoice, status_history
    DB-->>API: OK + kode pesanan
    API-->>Web: Pesanan tersimpan
    Web-->>Staff: Pesanan muncul dengan status "Diterima"

    Staff->>Web: Ubah status ke "Siap Diambil"
    Web->>API: Update status + catat riwayat
    API->>DB: UPDATE orders, INSERT order_status_history
    DB-->>API: OK

    Pelanggan->>Web: Buka /lacak, masukkan kode + no HP
    Web->>API: Verifikasi kode pesanan + no HP
    API->>DB: SELECT order, items, invoice WHERE kode & no HP cocok
    DB-->>API: Data pesanan (read-only)
    API-->>Web: Status, estimasi, total, status bayar
    Web-->>Pelanggan: Tampilan status cucian
```

**Alur status pesanan**

```mermaid
flowchart LR
    A[Diterima] --> B[Dicuci]
    B --> C[Dikeringkan / Disetrika]
    C --> D[Siap Diambil]
    D --> E[Sudah Diambil]
    A -.-> F[Dibatalkan]
    B -.-> F
    C -.-> F
```

---

## 6. Database Schema

Tabel utama yang dibutuhkan (PostgreSQL via Drizzle ORM):

**users** — akun staff
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik user |
| name | text | Nama staff |
| email | text (unik) | Email untuk login |
| password_hash | text | Kata sandi terenkripsi (Better Auth) |
| role | text | `staff` (versi awal hanya satu role) |
| created_at | timestamptz | Waktu dibuat |

**customers** — data pelanggan
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik pelanggan |
| name | text | Nama pelanggan |
| phone | text | Nomor HP (dipakai verifikasi lacak pesanan) |
| address | text (nullable) | Alamat opsional |
| notes | text (nullable) | Catatan (mis. "jangan pakai pewangi") |
| created_at | timestamptz | Waktu dibuat |

**services** — daftar layanan & harga
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik layanan |
| name | text | Nama layanan, mis. "Cuci Kering Setrika" |
| unit | text | Satuan: `kg` atau `pcs` |
| price | integer | Harga per satuan (Rupiah) |
| estimated_days | integer | Estimasi hari pengerjaan |
| is_active | boolean | Menandai layanan masih dipakai |
| created_at | timestamptz | Waktu dibuat |

**orders** — pesanan/cucian masuk
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik pesanan |
| order_code | text (unik) | Kode pesanan untuk pelanggan, mis. `LDY-240612-001` |
| customer_id | text (FK) | Relasi ke `customers.id` |
| staff_id | text (FK) | Relasi ke `users.id`, staff pencatat |
| status | text | `diterima` / `dicuci` / `dikeringkan` / `siap_diambil` / `sudah_diambil` / `dibatalkan` |
| intake_date | timestamptz | Tanggal cucian masuk |
| estimated_done | timestamptz (nullable) | Estimasi selesai |
| completed_at | timestamptz (nullable) | Waktu selesai/diambil |
| total_amount | integer | Total tagihan (Rupiah) |
| payment_status | text | `belum_lunas` / `lunas` |
| notes | text (nullable) | Catatan pesanan |
| created_at / updated_at | timestamptz | Waktu dibuat & diubah |

**order_items** — rincian layanan per pesanan
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik item |
| order_id | text (FK) | Relasi ke `orders.id` |
| service_id | text (FK) | Relasi ke `services.id` |
| service_name | text | Salinan nama layanan saat transaksi (agar riwayat aman) |
| qty | numeric(10,2) | Berat (kg) atau jumlah (pcs) |
| unit_price | integer | Harga satuan saat transaksi |
| subtotal | integer | qty × unit_price |

**order_status_history** — jejak perubahan status
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik riwayat |
| order_id | text (FK) | Relasi ke `orders.id` |
| status | text | Status yang dicapai |
| changed_by | text (FK) | Relasi ke `users.id` |
| note | text (nullable) | Catatan perubahan |
| created_at | timestamptz | Waktu perubahan |

**invoices** — tagihan
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik invoice |
| invoice_number | text (unik) | Nomor invoice, mis. `INV-240612-001` |
| order_id | text (FK, unik) | Relasi ke `orders.id` (1 pesanan = 1 invoice) |
| issued_at | timestamptz | Tanggal invoice terbit |
| total_amount | integer | Total tagihan |
| payment_status | text | `belum_lunas` / `lunas` |
| paid_at | timestamptz (nullable) | Waktu pelunasan |

**payments** — catatan pembayaran
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik pembayaran |
| invoice_id | text (FK) | Relasi ke `invoices.id` |
| amount | integer | Jumlah dibayar |
| method | text | `tunai` / `transfer` |
| received_by | text (FK) | Relasi ke `users.id` |
| paid_at | timestamptz | Waktu pembayaran |

**outlet_settings** — identitas outlet untuk invoice
| Field | Tipe | Kegunaan |
|---|---|---|
| id | text (PK) | ID unik (satu baris saja di versi awal) |
| name | text | Nama outlet |
| address | text | Alamat outlet |
| phone | text | Nomor HP outlet |
| invoice_footer | text (nullable) | Catatan kaki invoice (mis. "Terima kasih") |

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "mencatat"
    USERS ||--o{ ORDER_STATUS_HISTORY : "mengubah"
    USERS ||--o{ PAYMENTS : "menerima"
    CUSTOMERS ||--o{ ORDERS : "memiliki"
    ORDERS ||--|{ ORDER_ITEMS : "berisi"
    ORDERS ||--o{ ORDER_STATUS_HISTORY : "punya riwayat"
    ORDERS ||--|| INVOICES : "ditagihkan"
    INVOICES ||--o{ PAYMENTS : "dibayar lewat"
    SERVICES ||--o{ ORDER_ITEMS : "dipakai pada"

    USERS {
        text id PK
        text name
        text email UK
        text password_hash
        text role
        timestamptz created_at
    }
    CUSTOMERS {
        text id PK
        text name
        text phone
        text address
        text notes
        timestamptz created_at
    }
    SERVICES {
        text id PK
        text name
        text unit
        integer price
        integer estimated_days
        boolean is_active
    }
    ORDERS {
        text id PK
        text order_code UK
        text customer_id FK
        text staff_id FK
        text status
        timestamptz intake_date
        timestamptz estimated_done
        timestamptz completed_at
        integer total_amount
        text payment_status
        text notes
    }
    ORDER_ITEMS {
        text id PK
        text order_id FK
        text service_id FK
        text service_name
        numeric qty
        integer unit_price
        integer subtotal
    }
    ORDER_STATUS_HISTORY {
        text id PK
        text order_id FK
        text status
        text changed_by FK
        text note
        timestamptz created_at
    }
    INVOICES {
        text id PK
        text invoice_number UK
        text order_id FK
        timestamptz issued_at
        integer total_amount
        text payment_status
        timestamptz paid_at
    }
    PAYMENTS {
        text id PK
        text invoice_id FK
        integer amount
        text method
        text received_by FK
        timestamptz paid_at
    }
    OUTLET_SETTINGS {
        text id PK
        text name
        text address
        text phone
        text invoice_footer
    }
```

---

## 7. Tech Stack

Karena pilihan teknologi diserahkan ke rekomendasi, berikut pilihan yang paling pas untuk aplikasi satu outlet dengan satu staff — sederhana, murah, dan cepat jadi:

**Frontend**
- **Next.js (App Router) + TypeScript** — satu framework untuk halaman staff dan halaman pelanggan, sekaligus menangani server logic.
- **Tailwind CSS** — styling cepat dan konsisten.
- **shadcn/ui** — komponen tabel, form, dialog, dan badge status yang siap pakai.
- **TanStack Table** — tabel daftar cucian dengan filter dan pencarian.

**Backend**
- **Next.js Server Actions & Route Handlers** — tidak perlu server terpisah.
- **Better Auth** — login staff berbasis email/kata sandi + proteksi route `/dashboard`.
- **Zod** — validasi input form (mis. berat harus angka > 0).
- **Drizzle ORM** — query database yang type-safe dan mudah dibaca.

**Database**
- **PostgreSQL** sebagai satu-satunya database — dipakai di lokal maupun saat aplikasi sudah berjalan untuk outlet.
- **Drizzle ORM + connection pooler** (mis. koneksi pooled Neon atau Supabase pooler) agar pemakaian koneksi tetap hemat saat aplikasi dijalankan di hosting serverless.

**Deployment**
- **Vercel** untuk hosting aplikasi.
- **PostgreSQL terkelola (Neon atau Supabase)** untuk database — paket gratisnya cukup untuk kebutuhan satu outlet, dan bisa juga dijalankan lokal lewat Docker saat pengembangan.
- **GitHub** untuk version control dan auto-deploy.

**Pendukung**
- **date-fns** — format tanggal & estimasi selesai.
- **react-to-print / pdf-lib** — cetak atau unduh invoice sebagai PDF.
- **nanoid** — pembuatan kode pesanan & nomor invoice yang sulit ditebak.

**Alasan pemilihan**
Stack ini tidak memerlukan server terpisah, biaya hosting awal bisa nol sampai sangat murah, dan semuanya berbahasa TypeScript sehingga lebih mudah dirawat oleh satu orang. Karena database sudah PostgreSQL sejak awal, aplikasi siap tumbuh ke multi-outlet, laporan yang lebih berat, atau pembayaran online tanpa perlu pindah jenis database.