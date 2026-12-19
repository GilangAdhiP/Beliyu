<div align="center">
  <img src="public/images/logoapp.png" alt="Beliyu" width="140" />
  <h1>BELIYU</h1>
  <p><strong>Game Top-Up E-Commerce Platform</strong></p>
  <p>Aplikasi e-commerce produk digital berbasis web.</p>
  <img src="https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Brevo-008F72" alt="Brevo" />
  <img src="https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white" alt="Vercel" />
  <p><a href="https://beliyu.vercel.app/">Live Demo</a> · <a href="https://github.com/GilangAdhiP/Beliyu">Repository</a></p>
</div>

---

## Tentang Beliyu

Beliyu merupakan aplikasi e-commerce berbasis web yang dikembangkan untuk memenuhi tugas mata kuliah E-Commerce. Aplikasi ini mendemonstrasikan proses pembelian produk digital berupa top up game, mulai dari pemilihan produk hingga pembayaran, riwayat transaksi, dan layanan pelanggan.

Beliyu menyediakan antarmuka responsif untuk pengguna dan administrator, dengan database terpusat serta pengiriman email transaksi.

> **Catatan:** Pembayaran QR pada Beliyu merupakan simulasi untuk pembelajaran. Aplikasi tidak memproses pembayaran uang nyata atau mengirimkan saldo game secara nyata.

## Fitur Aplikasi

| Sisi pengguna                         | Sisi administrator                     |
| ------------------------------------- | -------------------------------------- |
| Katalog game dan pilihan nominal      | Dashboard statistik transaksi          |
| Pemesanan sebagai tamu atau pelanggan | Pengelolaan produk game                |
| Registrasi dan login                  | Pengaturan nominal dan harga           |
| Simulasi pembayaran QR                | Pengaturan status aktif produk         |
| Bukti transaksi melalui email         | Pemantauan transaksi dan status top up |
| Riwayat dan pelacakan transaksi       | Laporan penjualan                      |
| Pengajuan dan pelacakan komplain      | Balasan dan penyelesaian komplain      |
| Pengelolaan profil dan akun           | Pemantauan data pelanggan              |

## Alur Transaksi

```mermaid
flowchart TD
    A[Pilih game dan nominal] --> B[Isi informasi pemesanan]
    B --> C[QR pembayaran simulasi]
    C --> D[Konfirmasi simulasi]
    D --> E[Status pembayaran diperbarui]
    E --> F[Riwayat atau pelacakan transaksi]
    E --> G[Pengiriman bukti melalui email]
    F --> H[Komplain jika diperlukan]
    H --> I[Admin menanggapi komplain]
```

## Teknologi

| Teknologi    | Fungsi                                     |
| ------------ | ------------------------------------------ |
| Next.js      | Framework aplikasi web dan API server      |
| React        | Antarmuka pengguna                         |
| Tailwind CSS | Styling dan tata letak responsif           |
| Supabase     | Database, autentikasi, dan layanan backend |
| PostgreSQL   | Penyimpanan data relasional                |
| Brevo        | Pengiriman email transaksi                 |
| GitHub       | Version control dan repository             |
| Vercel       | Deployment aplikasi                        |

## Tampilan Aplikasi

**Live demo:** [beliyu.vercel.app](https://beliyu.vercel.app/)

<!-- Tambahkan screenshot asli setelah tersedia, misalnya:
![Beranda](docs/screenshots/beranda.png)
![Katalog](docs/screenshots/katalog.png)
![Dashboard Admin](docs/screenshots/admin.png)
Pastikan file gambar benar-benar ada dan tidak memuat data pribadi.
-->

## Struktur Proyek

Struktur utama (ringkas):

```text
Beliyu/
├── app/
│   ├── api/                  # Endpoint backend
│   ├── simulasi-bayar/       # Halaman simulasi pembayaran
│   ├── page.js              # Antarmuka utama
│   └── layout.js            # Layout dan metadata
├── lib/                     # Integrasi Supabase dan email
├── public/images/           # Logo dan aset produk
├── next.config.mjs          # Konfigurasi Next.js
├── package.json             # Dependensi dan scripts
└── README.md                # Dokumentasi proyek
```

## Instalasi Lokal

Prasyarat: Git, Node.js yang kompatibel dengan versi Next.js proyek, npm, serta konfigurasi Supabase dan Brevo yang sesuai.

```bash
git clone https://github.com/GilangAdhiP/Beliyu.git
cd Beliyu
npm ci
```

Buat file `.env.local` di direktori utama proyek dengan variabel berikut:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
BREVO_API_KEY=
BREVO_SENDER_EMAIL=
BREVO_SENDER_NAME=Beliyu
APP_URL=http://localhost:3000
```

Isi nilai dengan konfigurasi milik sendiri. Database Supabase juga harus memiliki skema, RPC, kebijakan akses, dan konfigurasi autentikasi yang sesuai dengan aplikasi. Instalasi dependensi dan pengisian variabel saja belum cukup untuk menyiapkan backend baru.

Jalankan aplikasi:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Untuk build produksi:

```bash
npm run build
npm run start
```

Pada PowerShell Windows, gunakan `npm.cmd` sebagai pengganti `npm` jika eksekusi skrip npm diblokir.

## Deployment

Aplikasi dipublikasikan melalui Vercel dan terhubung dengan repository GitHub. Konfigurasi environment variables produksi dikelola melalui dashboard Vercel.

## Keamanan dan Privasi

- Aplikasi menggunakan autentikasi Supabase dan pembatasan akses berdasarkan peran.
- Row Level Security (RLS) digunakan pada tabel database.
- Kredensial layanan backend disimpan sebagai environment variables server.
- Jangan memasukkan `.env.local`, password, API key, atau data pelanggan ke repository.
- Proyek ini merupakan prototipe akademik, bukan sistem pembayaran produksi yang telah diaudit secara menyeluruh.

## Status Proyek

Prototipe akademik untuk demonstrasi implementasi e-commerce produk digital.

---

<div align="center">
  <strong>BELIYU</strong><br />
  Academic E-Commerce Project
</div>
