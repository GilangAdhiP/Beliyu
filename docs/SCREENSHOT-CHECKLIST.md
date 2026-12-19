# Melengkapi gambar panduan

README berisi gambar asli halaman publik. Untuk melengkapi bagian yang membutuhkan
transaksi atau sesi login, gunakan akun demo dan data uji milik sendiri.

## Daftar gambar yang perlu diambil

- [ ] `11-qr-simulasi.jpg` — Halaman QR pembayaran simulasi
- [ ] `12-pembayaran-berhasil.jpg` — Pembayaran simulasi berhasil
- [ ] `13-bukti-email.jpg` — Bukti transaksi melalui email
- [ ] `14-hasil-lacak-transaksi.jpg` — Hasil pelacakan transaksi
- [ ] `15-detail-komplain.jpg` — Detail tiket dan percakapan
- [ ] `16-konfirmasi-akun.jpg` — Email konfirmasi akun
- [ ] `17-akun-customer.jpg` — Dashboard customer
- [ ] `18-riwayat-transaksi.jpg` — Riwayat transaksi customer
- [ ] `19-komplain-customer.jpg` — Komplain customer
- [ ] `20-pengaturan-akun.jpg` — Pengaturan profil dan akun
- [ ] `21-hapus-akun.jpg` — Konfirmasi hapus akun
- [ ] `22-dashboard-admin.jpg` — Dashboard administrator
- [ ] `23-kelola-game.jpg` — Pengelolaan game admin
- [ ] `24-kelola-nominal.jpg` — Pengelolaan nominal dan harga
- [ ] `25-transaksi-admin.jpg` — Daftar transaksi admin
- [ ] `26-komplain-admin.jpg` — Pengelolaan komplain
- [ ] `27-chat-cepat-admin.jpg` — Balasan dan chat cepat admin
- [ ] `28-pelanggan-admin.jpg` — Daftar pelanggan admin
- [ ] `29-laporan-penjualan.jpg` — Laporan penjualan

## Cara menambahkan

1. Simpan gambar dalam folder `docs/screenshots/`, menggunakan nama file di atas (JPG).
2. Tutup secara permanen data yang sensitif: email, password, token/URL konfirmasi,
   QR, kode transaksi/tiket, ID game pribadi, dan data milik pelanggan lain.
   Pakai data demo asli milik sendiri untuk pengujian; jangan tampilkan data asli pengguna lain.
3. Buka README.md. Cari komentar `<!-- SLOT: ... -->` yang cocok dengan gambar.
4. Hapus bagian `<!-- SLOT: ` dan ` -->` sehingga hanya sintaks gambar Markdown yang tersisa.
5. Setelah seluruh gambar tersedia, hapus catatan bahwa dokumentasi gambar belum lengkap.
6. Commit README.md dan folder docs/screenshots/ ke GitHub.

Jangan membagikan login, password, API key, maupun akses admin ke anggota kelompok.

