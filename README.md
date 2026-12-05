# KantinKu

Aplikasi web pemesanan dan pengantaran makanan kantin kampus berbasis **Laravel 12** dengan arsitektur **Model-View-Controller (MVC)**, antarmuka responsif **Tailwind CSS**, integrasi **MySQL**, serta **REST API v1** untuk operasi keranjang dan katalog secara asinkron.

---

## Ringkasan Fitur

### 1. Pembeli (`buyer`)
- **Eksplorasi Kantin & Katalog Menu:** Pencarian warung aktif, detail warung, serta filter menu berdasarkan kategori (`Makanan`, `Minuman`, `Camilan`).
- **Keranjang Multi-Kantin:** Penambahan item ke keranjang secara asinkron menggunakan Fetch API (`/api/v1/cart/add`) dengan dukungan pesanan dari lebih dari satu warung dalam satu keranjang.
- **Checkout & Pembayaran:** Pengisian alamat gedung/ruangan kampus, pemilihan metode pembayaran (`QRIS`, `Transfer Bank`, `E-Wallet`), tampilan kode QRIS, dan unggah bukti pembayaran.
- **Pelacakan Pesanan 6 Tahap:** Pemantauan status pesanan dari `Dibuat` -> `Dibayar` -> `Dimasak` -> `Siap` -> `Diantar` -> `Selesai`.
- **Sengketa & Layanan Bantuan:** Pengajuan keluhan pesanan lengkap dengan unggah bukti dan pemantauan tanggapan admin.
- **Profil & Avatar:** Pengaturan biodata dengan pilihan avatar kartun lokal atau unggah foto sendiri.

### 2. Penjual (`seller`)
- **Dashboard Warung:** Ringkasan omzet terverifikasi, jumlah pesanan aktif, pesanan selesai, dan pembayaran menunggu verifikasi.
- **Manajemen Warung & Menu:** Pengaturan nama, deskripsi, jam operasional, status buka/tutup warung, serta CRUD menu makanan/minuman beserta status ketersediaan.
- **Antrean Pesanan & Verifikasi Pembayaran:** Pembaruan status dapur (`processing`, `ready`, `done`, `cancelled`) serta validasi bukti transfer pembeli.
- **Status Persetujuan Akun:** Halaman status `pending` / `rejected` bagi pendaftar penjual baru sebelum disetujui admin.

### 3. Driver (`driver`)
- **Dashboard Pengantaran:** Pemantauan pesanan siap antar, pengantaran aktif, dan riwayat selesai.
- **Pengambilan & Pembaruan Status Antar:** Ambil pesanan dari warung (`picked`), mulai perjalanan (`onway`), hingga konfirmasi selesai diterima pembeli (`done`).
- **Profil Kurir:** Pengelolaan informasi kontak dan avatar profil.

### 4. Admin (`admin`)
- **Dashboard Sistem:** Ringkasan total pendapatan, jumlah transaksi, warung aktif, pendaftar penjual menunggu persetujuan, sengketa terbuka, dan log aktivitas terbaru.
- **Persetujuan Penjual & Warung:** Verifikasi akun penjual baru sekaligus sinkronisasi persetujuan warungnya.
- **Manajemen Pengguna:** Pencarian, filter per peran, tambah admin baru, edit data, aktivasi/nonaktivasi akun, serta hapus pengguna.
- **Laporan Transaksi & Ekspor CSV:** Rekapitulasi pendapatan per warung dan ekspor data transaksi ke file `.csv`.
- **Mediasi Sengketa & Audit Log:** Penyelesaian laporan sengketa pembeli serta pencatatan seluruh tindakan administratif pada tabel `activity_logs`.

---

## Teknologi yang Digunakan

| Komponen | Teknologi |
| --- | --- |
| Backend Framework | Laravel 12 (PHP 8.2+) |
| Database | MySQL (`pdo_mysql`) |
| Frontend & Styling | Blade Templates, Tailwind CSS, Vanilla JavaScript (Fetch API) |
| Build Tool | Vite 7 |
| Feature Testing | PHPUnit 11 |
| Performance Testing | Grafana k6 |

---

## Struktur Basis Data

Skema database utama terdiri dari 7 tabel relasional:
- `users` — data akun untuk peran `admin`, `buyer`, `seller`, dan `driver` (termasuk status aktif, approval penjual, alamat, dan avatar).
- `shops` — data warung kantin, lokasi blok, jam buka, status operasional, dan status persetujuan.
- `menu_items` — katalog makanan/minuman per warung beserta harga, kategori, dan ketersediaan.
- `orders` — transaksi pesanan, ongkos kirim, metode & status pembayaran, bukti bayar, status pesanan, dan status pengantaran.
- `order_items` — rincian item menu pada setiap pesanan.
- `disputes` — tiket sengketa/komplain pembeli beserta resolusi admin.
- `activity_logs` — rekam jejak aktivitas administratif.

---

## Endpoint REST API v1

Seluruh endpoint berada di bawah prefix `/api/v1` dan mengembalikan respons JSON terstruktur:

| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/api/v1/canteens` | Daftar warung kantin yang telah disetujui (mendukung query `?q=`) |
| `GET` | `/api/v1/canteens/{id}` | Detail warung kantin beserta daftar menu yang tersedia |
| `GET` | `/api/v1/menus` | Katalog menu tersedia (mendukung query `?category=` dan `?q=`) |
| `GET` | `/api/v1/orders/{id}` | Detail pesanan beserta relasi pembeli, warung, driver, dan item |
| `GET` | `/api/v1/cart` | Ringkasan isi keranjang belanja pada sesi aktif |
| `POST` | `/api/v1/cart/add` | Menambahkan item menu ke keranjang belanja secara asinkron |

---

## Struktur Direktori Utama

```text
├── app/
│   ├── Http/Controllers/    # Landing, Auth, Buyer, Seller, Driver, Admin, Api, Demo
│   └── Models/              # User, Shop, MenuItem, Order, OrderItem, Dispute, ActivityLog
├── database/
│   ├── migrations/          # Skema tabel users, cache, jobs, dan tabel inti KantinKu
│   └── seeders/             # DatabaseSeeder dengan data akun, warung, menu, pesanan, sengketa, log
├── public/
│   ├── images/avatars/      # Aset avatar kartun 2D lokal
│   └── js/kantinku.js       # Fetch API keranjang & notifikasi toast
├── resources/views/         # Blade views untuk landing, auth, buyer, seller, driver, admin
├── routes/web.php           # Definisi route web dan REST API v1
├── scripts/run-k6.sh        # Runner pengujian performa k6 lokal
└── tests/
    ├── Feature/             # Pengujian fitur PHPUnit
    └── k6/                  # Skrip smoke, load, stress, spike, dan soak test
```

---

## Instalasi & Menjalankan Secara Lokal

### Prasyarat
- PHP 8.2 atau lebih baru dengan ekstensi: `pdo_mysql`, `mbstring`, `openssl`, `curl`, `xml`, `dom`, `fileinfo`
- Composer
- MySQL / MariaDB
- Node.js & npm (opsional, untuk kompilasi aset lokal dengan Vite)
- Grafana k6 (opsional, untuk pengujian performa)

### Langkah Setup
1. **Install dependensi PHP:**
   ```bash
   composer install
   ```
2. **Salin dan sesuaikan konfigurasi environment:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   Pastikan database `kantinku` sudah dibuat di MySQL dan kredensial pada `.env` sesuai:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=kantinku
   DB_USERNAME=root
   DB_PASSWORD=
   SESSION_DRIVER=file
   ```
3. **Jalankan migrasi, seeder, dan symbolic link storage:**
   ```bash
   php artisan migrate:fresh --seed
   php artisan storage:link
   ```
4. **Jalankan server pengembangan Laravel:**
   ```bash
   php artisan serve
   ```
   Akses aplikasi di `http://127.0.0.1:8000`.

---

## Akun Demo

Password seluruh akun demo bawaan seeder adalah `password123`:

| Peran | Nama | Email |
| --- | --- | --- |
| Admin | Rina Kartika | `admin@kantinku.ac.id` |
| Pembeli | Andi Pratama | `andi@student.ac.id` |
| Penjual | Siti Aminah | `siti@warung.id` |
| Driver | Budi Santoso | `budi.driver@kantinku.ac.id` |

---

## Pengujian

### Feature Test (PHPUnit)
```bash
php artisan test
```

### Performance Test (k6)
Suite pengujian performa di `tests/k6/` mengakses 32 endpoint `GET` (27 halaman HTML dan 5 endpoint REST API v1) secara *read-only* tanpa mengubah data transaksi.

1. Jalankan server Laravel di terminal pertama (gunakan multi-worker pada Linux agar pengujian paralel optimal):
   ```bash
   PHP_CLI_SERVER_WORKERS=4 php artisan serve --host=0.0.0.0 --port=8000
   ```
2. Jalankan skenario pengujian di terminal kedua:
   ```bash
   bash scripts/run-k6.sh smoke   # 1 VU, 1 iterasi (cek koneksi 32 endpoint)
   bash scripts/run-k6.sh load    # Naik hingga 25 VU, durasi 2 menit
   bash scripts/run-k6.sh stress  # Naik hingga 75 VU, durasi 3 menit 30 detik
   bash scripts/run-k6.sh spike   # Lonjakan 5 -> 100 VU, durasi 1 menit 20 detik
   bash scripts/run-k6.sh soak    # Stabil pada 20 VU, durasi 12 menit
   ```
