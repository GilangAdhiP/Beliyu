<div align="center">
  <img src="public/images/logoapp.png" alt="Beliyu" width="500" />

  <h1>BELIYU</h1>

  <p><strong>Game Top-Up E-Commerce Platform</strong></p>

  <p>Aplikasi e-commerce produk digital berbasis web.</p>

  <img src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Brevo-008F72" alt="Brevo" />
  <img src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" />

  <p>
    <a href="https://beliyu.vercel.app/">Live Demo</a> |
    <a href="https://github.com/GilangAdhiP/Beliyu">Repository</a>
  </p>
</div>

---

## Tentang Beliyu

Beliyu merupakan aplikasi e-commerce berbasis web yang dikembangkan untuk memenuhi tugas mata kuliah E-Commerce.

Aplikasi ini mendemonstrasikan proses pembelian produk digital berupa top up game, mulai dari pemilihan produk, pemesanan, simulasi pembayaran, pelacakan transaksi, hingga layanan pelanggan.

Beliyu memiliki antarmuka responsif, database terpusat, sistem autentikasi pengguna, pengiriman email transaksi, serta dashboard administrator.

> **Pemberitahuan:** Beliyu merupakan prototipe akademik. Seluruh pembayaran bersifat simulasi dan tidak melibatkan transfer uang maupun pengiriman saldo game secara nyata.

## Daftar Isi

- [Jenis Pengguna](#jenis-pengguna)
- [Fitur Aplikasi](#fitur-aplikasi)
- [Teknologi](#teknologi)
- [Alur Transaksi](#alur-transaksi)
- [Panduan Penggunaan](#panduan-penggunaan)
- [Struktur Proyek](#struktur-proyek)
- [Instalasi Lokal](#instalasi-lokal)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Deployment](#deployment)
- [Keamanan dan Privasi](#keamanan-dan-privasi)
- [Tim Pengembang](#tim-pengembang)
- [Status Proyek](#status-proyek)

---

## Jenis Pengguna

Beliyu menyediakan tiga jenis akses:

| Pengguna      | Keterangan                                                   |
| ------------- | ------------------------------------------------------------ |
| Guest         | Pengguna yang dapat melakukan pemesanan tanpa membuat akun.  |
| Customer      | Pengguna terdaftar yang memiliki akun dan riwayat transaksi. |
| Administrator | Pengguna dengan hak akses khusus untuk mengelola aplikasi.   |

---

## Fitur Aplikasi

### Fitur Guest dan Customer

- Katalog game.
- Pencarian game.
- Game populer dan top up favorit.
- Pemilihan nominal dan harga.
- Pemesanan tanpa login.
- Simulasi pembayaran menggunakan QR Code.
- Pembaruan status pembayaran otomatis.
- Batas waktu pembayaran 15 menit.
- Pengiriman bukti transaksi melalui email.
- Pelacakan transaksi.
- Pengajuan dan pelacakan komplain.
- Percakapan dengan administrator.

### Fitur Akun Customer

- Registrasi akun.
- Verifikasi email.
- Login dan logout.
- Pengelolaan informasi pribadi.
- Riwayat transaksi.
- Riwayat komplain.
- Perubahan password.
- Reset password melalui email.
- Penghapusan akun dengan konfirmasi password.

### Fitur Administrator

- Dashboard statistik transaksi.
- Ringkasan penjualan simulasi.
- Grafik penjualan periode 7 dan 30 hari.
- Statistik produk terlaris.
- Pemantauan jumlah pelanggan.
- Pengelolaan produk game.
- Pengunggahan gambar produk.
- Pengelolaan nominal dan harga.
- Aktivasi dan deaktivasi produk.
- Pencarian dan penyaringan transaksi.
- Pemantauan status pembayaran.
- Pengelolaan komplain pelanggan.
- Balasan manual dan chat cepat.
- Pembaruan status komplain.

### Fitur Otomatisasi Sistem

- Pembuatan kode transaksi unik.
- Pembuatan kode tiket komplain unik.
- Pembaruan status transaksi berdasarkan batas waktu.
- Penghapusan transaksi kedaluwarsa sesuai masa penyimpanan.
- Perlindungan transaksi yang memiliki komplain.
- Pengiriman bukti transaksi melalui email.

---

## Teknologi

| Teknologi    | Fungsi                                                          |
| ------------ | --------------------------------------------------------------- |
| Next.js      | Framework aplikasi web dan API server.                          |
| React        | Pengembangan antarmuka pengguna.                                |
| Tailwind CSS | Styling dan tata letak responsif.                               |
| JavaScript   | Logika dan interaksi aplikasi.                                  |
| Supabase     | Autentikasi, database, penyimpanan gambar, dan layanan backend. |
| PostgreSQL   | Penyimpanan data relasional.                                    |
| Brevo        | Pengiriman email bukti transaksi.                               |
| Git          | Pengelolaan versi source code.                                  |
| GitHub       | Penyimpanan repository proyek.                                  |
| Vercel       | Deployment dan hosting aplikasi.                                |

---

## Alur Transaksi

```mermaid
flowchart TD
    A[Buka Beliyu] --> B[Pilih Game]
    B --> C[Masukkan ID Game dan Pilih Nominal]
    C --> D[Checkout]
    D --> E[QR Pembayaran Simulasi]
    E --> F{Konfirmasi sebelum 15 menit?}
    F -->|Ya| G[Konfirmasi Berhasil]
    F -->|Tidak| H[Transaksi Kedaluwarsa]
    G --> I[Pengiriman Bukti Email]
    G --> J[Riwayat atau Pelacakan Transaksi]
    J --> K{Ada Kendala?}
    K -->|Ya| L[Ajukan Komplain]
    K -->|Tidak| M[Selesai]
    L --> N[Admin Menangani Komplain]
    N --> M
```

---

## Panduan Penggunaan

Aplikasi dapat diakses melalui:

**https://beliyu.vercel.app/**

### 1. Mengakses Halaman Utama

1. Buka website Beliyu melalui browser.
2. Lihat daftar game populer atau top up favorit.
3. Gunakan kolom pencarian untuk menemukan game.
4. Buka menu Game untuk melihat katalog yang tersedia.
5. Pilih game yang ingin dipesan.

### 2. Pemesanan sebagai Guest

Guest dapat melakukan pemesanan tanpa membuat akun.

1. Pilih game yang diinginkan.
2. Masukkan ID pengguna game.
3. Masukkan ID zona apabila diperlukan.
4. Pilih nominal top up.
5. Masukkan email yang aktif.
6. Periksa kembali informasi pemesanan.
7. Klik Beli Sekarang.
8. Sistem akan menampilkan QR pembayaran simulasi.

### 3. Simulasi Pembayaran

1. Pindai QR Code menggunakan kamera smartphone.
2. Buka tautan yang terdapat pada QR Code.
3. Ikuti proses konfirmasi pembayaran simulasi.
4. Tunggu status transaksi diperbarui.
5. Setelah konfirmasi berhasil, periksa bukti transaksi melalui email.
6. Simpan kode transaksi untuk keperluan pelacakan.

**Ketentuan pembayaran:**

- QR pembayaran memiliki batas waktu 15 menit.
- Transaksi yang melewati batas waktu akan menjadi kedaluwarsa.
- Pengguna dapat membuat transaksi baru apabila transaksi sebelumnya kedaluwarsa.
- Pembayaran hanya merupakan simulasi dan tidak membutuhkan transfer uang.

### 4. Registrasi Akun Customer

1. Buka menu Login.
2. Pilih Daftar di sini.
3. Masukkan nama dan alamat email aktif.
4. Buat password minimal 8 karakter.
5. Masukkan konfirmasi password.
6. Selesaikan proses registrasi.
7. Lakukan verifikasi email jika diminta.
8. Login menggunakan akun yang telah terdaftar.

### 5. Menggunakan Akun Customer

Setelah login, Customer dapat melakukan pemesanan seperti Guest.

Perbedaannya, transaksi Customer terhubung dengan akun sehingga dapat dilihat kembali melalui riwayat transaksi.

Menu Akun menyediakan:

| Menu              | Fungsi                                       |
| ----------------- | -------------------------------------------- |
| Informasi Pribadi | Melihat dan memperbarui informasi profil.    |
| Riwayat Transaksi | Melihat data dan status pemesanan.           |
| Komplain Saya     | Melihat keluhan dan tanggapan administrator. |
| Ubah Password     | Mengganti password akun.                     |
| Keluar dari Akun  | Mengakhiri sesi login.                       |
| Hapus Akun        | Menghapus akun dengan konfirmasi password.   |

### 6. Lupa Password

1. Buka halaman Login.
2. Pilih Lupa Password.
3. Masukkan email akun yang terdaftar.
4. Kirim permintaan reset password.
5. Periksa kotak masuk atau folder spam email.
6. Buka tautan reset yang diterima.
7. Masukkan password baru dan konfirmasinya.

### 7. Pelacakan Transaksi

1. Buka menu Bantuan.
2. Pilih Lacak Transaksi.
3. Masukkan kode transaksi yang diawali `BLY-SIM`.
4. Untuk Guest, masukkan email yang digunakan saat pemesanan.
5. Jalankan pencarian transaksi.
6. Sistem menampilkan informasi pesanan apabila data dan hak akses sesuai.

Customer juga dapat melihat transaksi miliknya melalui Riwayat Transaksi pada menu Akun.

### 8. Mengajukan Komplain

1. Buka menu Bantuan.
2. Pilih Ajukan Komplain.
3. Pilih kategori kendala.
4. Masukkan kode transaksi yang valid.
5. Lengkapi informasi email dan deskripsi kendala.
6. Klik Kirim Komplain.
7. Simpan kode tiket yang diberikan sistem.

Kategori komplain meliputi:

- Top Up Belum Masuk.
- Masalah Pembayaran.
- Kesalahan ID Game.
- Pesanan Bermasalah.
- Komplain Lainnya.

Customer juga dapat mengakses komplain melalui menu Komplain Saya.

### 9. Pelacakan Komplain

1. Buka menu Bantuan.
2. Pilih Lacak Komplain.
3. Masukkan kode tiket yang diawali `BLY-CS`.
4. Untuk Guest, masukkan email komplain.
5. Jalankan pencarian.
6. Lihat status komplain dan tanggapan administrator.
7. Kirim balasan apabila diperlukan dan tiket masih terbuka.

**Status komplain:**

| Status   | Keterangan                                       |
| -------- | ------------------------------------------------ |
| Menunggu | Komplain telah diterima dan menunggu penanganan. |
| Diproses | Komplain sedang diperiksa oleh administrator.    |
| Selesai  | Komplain telah diselesaikan dan tiket ditutup.   |

> Kode transaksi `BLY-SIM` berbeda dengan kode tiket komplain `BLY-CS`.

### 10. Penggunaan Administrator

Halaman Administrator hanya dapat diakses menggunakan akun yang memiliki peran Admin.

#### Dashboard

Administrator dapat melihat:

- Total transaksi.
- Pembayaran simulasi berhasil.
- Transaksi menunggu pembayaran.
- Transaksi kedaluwarsa.
- Total penjualan simulasi.
- Tingkat keberhasilan transaksi.
- Jumlah pelanggan terdaftar.
- Produk aktif.
- Komplain aktif.
- Grafik penjualan.
- Produk terlaris.

#### Pengelolaan Produk

1. Buka menu Produk.
2. Pilih Tambah Produk Baru atau Edit.
3. Masukkan nama game dan publisher.
4. Unggah gambar produk.
5. Atur kebutuhan ID pengguna dan ID zona.
6. Simpan perubahan.

#### Pengelolaan Nominal

1. Buka menu Produk.
2. Pilih game yang akan dikelola.
3. Klik Kelola Nominal.
4. Tambahkan atau edit nominal.
5. Tentukan harga paket.
6. Simpan perubahan.
7. Atur status aktif atau nonaktif sesuai kebutuhan.

#### Pengelolaan Transaksi

1. Buka menu Transaksi.
2. Cari pesanan berdasarkan kode transaksi, email, atau nama game.
3. Gunakan filter berdasarkan status transaksi.
4. Periksa detail pemesanan dan status pembayaran simulasi.
5. Lihat transaksi yang berkaitan dengan komplain apabila tersedia.

#### Pengelolaan Komplain

1. Buka menu Komplain.
2. Pilih tiket pelanggan yang akan ditangani.
3. Periksa informasi dan transaksi terkait.
4. Gunakan Terima & Proses Komplain untuk memulai penanganan.
5. Kirim tanggapan manual apabila diperlukan.
6. Gunakan Selesaikan Komplain setelah pemeriksaan selesai.

---

## Struktur Proyek

```text
Beliyu/
├── app/
│   ├── api/
│   │   ├── hapus-akun/
│   │   ├── komplain-guest/
│   │   └── pembayaran-simulasi/
│   │       ├── create/
│   │       ├── confirm/
│   │       ├── status/
│   │       └── track/
│   ├── simulasi-bayar/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.js
│   └── page.js
├── lib/
│   ├── brevo.js
│   ├── receipt-email.js
│   ├── supabase-server.js
│   └── supabase.js
├── public/
│   └── images/
├── next.config.mjs
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

---

## Instalasi Lokal

### Prasyarat

Pastikan perangkat telah memiliki:

- Git.
- Node.js yang kompatibel dengan versi Next.js proyek.
- npm.
- Konfigurasi Supabase.
- Konfigurasi Brevo.

### Clone Repository

```bash
git clone https://github.com/GilangAdhiP/Beliyu.git
```

### Masuk ke Direktori Proyek

```bash
cd Beliyu
```

### Instalasi Dependensi

```bash
npm ci
```

Jika PowerShell Windows memblokir eksekusi skrip npm, gunakan:

```powershell
npm.cmd ci
```

---

## Konfigurasi Environment

Buat file `.env.local` pada direktori utama proyek.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
BREVO_API_KEY=
BREVO_SENDER_EMAIL=
BREVO_SENDER_NAME=Beliyu
APP_URL=http://localhost:3000
```

Isi konfigurasi menggunakan kredensial layanan milik sendiri.

**Penting:**

- Jangan mengunggah file `.env.local` ke GitHub.
- Jangan membagikan Service Role Key atau Brevo API Key.
- Database Supabase harus memiliki skema, fungsi RPC, kebijakan RLS, dan konfigurasi autentikasi yang sesuai.
- Instalasi dependensi saja belum cukup untuk menyiapkan backend Beliyu baru.

### Menjalankan Development Server

```bash
npm run dev
```

Akses melalui:

```text
http://localhost:3000
```

### Production Build

```bash
npm run build
```

### Menjalankan Production Server

```bash
npm run start
```

---

## Deployment

Beliyu dipublikasikan menggunakan Vercel dan terhubung dengan repository GitHub.

Konfigurasi environment variables produksi dikelola melalui dashboard Vercel.

**Live Demo:**

[https://beliyu.vercel.app/](https://beliyu.vercel.app/)

---

## Keamanan dan Privasi

Beliyu menerapkan beberapa mekanisme pembatasan akses, antara lain:

- Autentikasi menggunakan Supabase Auth.
- Pemisahan akses Customer dan Administrator.
- Row Level Security pada tabel database.
- Validasi data transaksi.
- Pembatasan akses terhadap fungsi database.
- Penyimpanan hash token pembayaran.
- Penyimpanan kredensial layanan dalam environment variables.
- Konfirmasi password untuk penghapusan akun.
- Anonimisasi informasi tertentu dari transaksi akun yang dihapus.

Pengguna disarankan menjaga kerahasiaan password, kode transaksi, kode tiket, dan informasi akun.

Untuk kegiatan demonstrasi, gunakan data pengujian serta email khusus demo. Hindari menampilkan informasi pribadi, kode transaksi yang dapat digunakan, dan kredensial administrator kepada publik.

Beliyu merupakan prototipe akademik dan belum melalui audit keamanan menyeluruh untuk penggunaan komersial.

---

## Tim Pengembang

Beliyu dikembangkan sebagai proyek kelompok mata kuliah E-Commerce yang beranggotakan 7 orang.

---

## Status Proyek

Beliyu merupakan prototipe akademik yang telah melalui pengembangan, pengujian fitur utama, dan deployment.

Aplikasi dapat digunakan untuk mendemonstrasikan konsep e-commerce produk digital dari sisi pengguna maupun administrator.

Pengembangan untuk transaksi uang nyata, integrasi penyedia top up, dan penggunaan komersial memerlukan penyesuaian serta pengujian lebih lanjut.

---

<div align="center">
  <strong>BELIYU</strong>
  <p>Academic E-Commerce Project</p>
</div>
