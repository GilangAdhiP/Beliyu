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
| Pengelolaan profil dan akun           | Pemantauan jumlah pelanggan            |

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

## Panduan Penggunaan Aplikasi

Panduan berikut menggunakan tangkapan layar aplikasi Beliyu yang sudah dipublikasikan. Data akun, alamat email, kode transaksi, kode tiket, dan QR yang dapat dipindai telah disamarkan pada gambar yang relevan. Seluruh pembelian adalah **simulasi**, bukan pembayaran uang asli atau pengiriman saldo game.

### A. Pengguna tanpa akun (Guest)

#### 1. Buka Beliyu

Kunjungi [beliyu.vercel.app](https://beliyu.vercel.app/). Pada halaman Beranda, pengguna dapat melihat game populer dan mencari game melalui kolom pencarian.

![Halaman beranda Beliyu](docs/screenshots/01-beranda.jpg)

#### 2. Pilih game

Klik menu **Game**, lalu klik **TOP UP** pada game yang diinginkan.

![Katalog game Beliyu](docs/screenshots/02-katalog.jpg)

#### 3. Isi informasi pemesanan

Masukkan ID pengguna game dan Zone ID jika diperlukan. Pilih nominal top up, isi email pesanan, periksa item serta total harga di bagian Checkout, lalu klik **Beli Sekarang** jika data sudah sesuai.

![Formulir pemesanan dan ringkasan checkout](docs/screenshots/03-pemesanan.jpg)

> ID dan email pada gambar hanyalah data contoh. Gunakan alamat email demo yang dapat diakses sendiri jika ingin menguji pengiriman bukti transaksi.

#### 4. Lakukan pembayaran simulasi

Setelah pesanan dibuat, halaman pembayaran menampilkan QR simulasi. Buka QR dengan perangkat yang dapat memindainya, lalu ikuti konfirmasi simulasi. QR berlaku selama 15 menit. Tidak perlu mentransfer uang.

![Halaman QR pembayaran simulasi](docs/screenshots/11-qr-simulasi.jpg)

![Halaman konfirmasi setelah QR dipindai](docs/screenshots/11b-konfirmasi-qr.jpg)

_Contoh tampilan QR dan konfirmasi diambil dari akun demo Customer; alurnya sama untuk Guest. QR pada dokumentasi disamarkan._

#### 5. Periksa hasil transaksi

Setelah konfirmasi berhasil, status pembayaran diperbarui. Simpan kode transaksi BLY-SIM untuk pelacakan. Bukti transaksi dikirim melalui email apabila layanan email berhasil mengirimkannya.

![Pembayaran simulasi berhasil](docs/screenshots/12-pembayaran-berhasil.jpg)

Periksa kotak masuk dan folder spam pada email pesanan. Tangkapan layar kotak masuk tidak disertakan untuk menjaga privasi.

#### 6. Buka pusat bantuan

Klik **Bantuan**. Terdapat pilihan Lacak Transaksi, Ajukan Komplain, dan Lacak Komplain.

![Pusat bantuan Beliyu](docs/screenshots/04-bantuan.jpg)

#### 7. Lacak transaksi

Klik **Lacak Transaksi**. Masukkan kode transaksi berawalan BLY-SIM dan email sesuai pesanan, kemudian klik tombol pelacakan.

![Formulir lacak transaksi](docs/screenshots/05-lacak-transaksi.jpg)

![Hasil pelacakan transaksi](docs/screenshots/14-hasil-lacak-transaksi.jpg)

#### 8. Ajukan komplain

Kembali ke menu Bantuan dan pilih **Ajukan Komplain**. Pilih jenis kendala, masukkan ID transaksi yang sudah dibayar, email yang sesuai, dan deskripsi kendala. Klik **Kirim Komplain**, kemudian simpan kode tiket BLY-CS.

![Formulir pengajuan komplain](docs/screenshots/06-ajukan-komplain.jpg)

![Tombol kirim komplain](docs/screenshots/06-ajukan-komplain-bawah.jpg)

#### 9. Lacak komplain

Pilih **Lacak Komplain**, masukkan kode tiket BLY-CS dan email sesuai komplain. Pengguna dapat melihat status tiket dan balasan admin serta membalas jika tiket belum selesai.

![Formulir lacak komplain](docs/screenshots/07-lacak-komplain.jpg)

![Detail tiket dan percakapan](docs/screenshots/15-detail-komplain.jpg)

> **Perbedaan kode:** BLY-SIM digunakan untuk melacak transaksi; BLY-CS digunakan untuk melacak tiket komplain.

### B. Pengguna terdaftar (Customer)

#### 1. Buka login

Klik **Login** pada navigasi atas. Pengguna yang belum memiliki akun dapat memilih **Daftar di sini**.

![Halaman login Beliyu](docs/screenshots/08-login.jpg)

#### 2. Daftar dan verifikasi akun

Isi nama, email, password, dan konfirmasi password. Klik **Daftar** lalu periksa email untuk menyelesaikan konfirmasi akun.

![Formulir pendaftaran akun](docs/screenshots/09-registrasi.jpg)

Buka tautan konfirmasi yang masuk ke email sendiri. Tangkapan layar kotak masuk tidak disertakan untuk menjaga privasi.

#### 3. Masuk ke akun

Kembali ke halaman Login dan gunakan email serta password yang telah terdaftar.

![Formulir login akun](docs/screenshots/08-login.jpg)

#### 4. Buka menu Akun

Pilih menu **Akun** untuk mengakses fitur pelanggan, seperti profil, riwayat transaksi, dan komplain.

![Dashboard customer](docs/screenshots/17-akun-customer.jpg)

#### 5. Lakukan top up dan periksa riwayat

Pilih game dan ikuti proses top up seperti pada panduan Guest. Setelah selesai, buka menu riwayat untuk melihat transaksi yang terkait dengan akun tersebut.

![Contoh pemesanan saat login](docs/screenshots/11a-pemesanan-customer.jpg)

![Riwayat transaksi customer](docs/screenshots/18-riwayat-transaksi.jpg)

#### 6. Ajukan dan pantau komplain

Buka fitur komplain, pilih transaksi yang sesuai, isi kendala, dan kirimkan laporan. Pantau status serta balasan administrator.

![Komplain customer](docs/screenshots/19-komplain-customer.jpg)

Klik **Ajukan komplain** untuk membuka formulir.

![Formulir komplain Customer](docs/screenshots/19a-form-komplain-customer.jpg)

#### 7. Kelola akun

Pengguna dapat mengelola profil, mengganti password, keluar dari akun, atau menghapus akun dengan konfirmasi password. Penghapusan akun menghilangkan akses ke riwayat akun lama; lakukan hanya pada akun demo jika sedang menguji fitur ini.

![Pengaturan profil dan akun](docs/screenshots/20-pengaturan-akun.jpg)

![Formulir perubahan password](docs/screenshots/20a-ubah-password.jpg)
![Konfirmasi hapus akun](docs/screenshots/21-hapus-akun.jpg)

#### 8. Lupa password

Pada halaman Login, klik **Lupa password?**. Masukkan email akun dan pilih **Kirim tautan reset**. Ikuti petunjuk pada email untuk membuat password baru.

![Halaman lupa password](docs/screenshots/10-lupa-password.jpg)

### C. Administrator

Akses administrator hanya untuk akun dengan peran admin yang telah diberi izin. Jangan membagikan kredensial admin dalam README, video, ataupun repository.

#### 1. Login sebagai admin

Buka Login dan masuk menggunakan akun administrator yang berwenang.

![Halaman login](docs/screenshots/08-login.jpg)

#### 2. Lihat dashboard

Dashboard menampilkan ringkasan transaksi, pembayaran simulasi, penjualan, pengguna, produk, dan komplain.

![Dashboard administrator](docs/screenshots/22-dashboard-admin.jpg)

#### 3. Kelola produk game

Pada menu **Produk**, admin dapat menambah atau mengubah data game, gambar, serta status aktif produk. Gunakan tombol tambah produk untuk membuka formulir produk baru.

![Pengelolaan game admin](docs/screenshots/23-kelola-game.jpg)

![Formulir tambah game](docs/screenshots/23a-tambah-produk.jpg)

#### 4. Kelola nominal dan harga

Pilih game yang ingin dikelola. Tambahkan atau ubah pilihan nominal, harga, dan status ketersediaannya.

![Pengelolaan nominal dan harga](docs/screenshots/24-kelola-nominal.jpg)

#### 5. Pantau transaksi

Buka menu transaksi untuk melihat data pesanan dan status pembayaran, termasuk transaksi Guest dan Customer. Status pembayaran simulasi diperbarui setelah QR dikonfirmasi.

![Daftar transaksi admin](docs/screenshots/25-transaksi-admin.jpg)

#### 6. Tangani komplain

Buka menu komplain, pilih tiket, baca keluhan, dan kirim tanggapan atau gunakan chat cepat. Kelola status tiket dari Menunggu, Diproses, hingga Selesai sesuai kondisi penanganan.

![Pengelolaan komplain](docs/screenshots/26-komplain-admin.jpg)
![Balasan dan chat cepat admin](docs/screenshots/27-chat-cepat-admin.jpg)

#### 7. Pantau jumlah pelanggan

Pada **Dashboard**, kartu Pelanggan Terdaftar menampilkan jumlah akun pelanggan.

![Jumlah pelanggan terdaftar pada Dashboard](docs/screenshots/22-dashboard-admin.jpg)

#### 8. Lihat laporan penjualan

Pada **Dashboard**, gulir ke Grafik penjualan simulasi dan Produk terlaris. Pilih periode 7 hari atau 30 hari untuk melihat grafik. Nilai penjualan merupakan hasil simulasi, bukan pendapatan nyata.

![Laporan penjualan](docs/screenshots/29-laporan-penjualan.jpg)

> **Dokumentasi gambar:** Tangkapan layar halaman Guest, Customer, dan Admin diambil dari aplikasi yang berjalan. Data sensitif disamarkan; tangkapan layar dari kotak masuk email tidak disertakan.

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
├── docs/screenshots/        # Gambar panduan penggunaan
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

## Tim Pengembang

Proyek kelompok mata kuliah E-Commerce — 7 anggota.

<!-- Tambahkan nama dan NPM anggota setelah mendapat persetujuan untuk publikasi. -->

## Status Proyek

Prototipe akademik untuk demonstrasi implementasi e-commerce produk digital.

---

<div align="center">
  <strong>BELIYU</strong><br />
  Academic E-Commerce Project
</div>
