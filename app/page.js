"use client";

import { useState } from "react";

const games = [
  {
    id: 1,
    nama: "Mobile Legends",
    publisher: "Moonton",
    gambar: "/images/game/ML.png",
  },
  {
    id: 2,
    nama: "Free Fire",
    publisher: "Garena",
    gambar: "/images/game/FF.png",
  },
  {
    id: 3,
    nama: "PUBG Mobile",
    publisher: "Krafton",
    gambar: "/images/game/PUBG.png",
  },
  {
    id: 4,
    nama: "Genshin Impact",
    publisher: "HoYoverse",
    gambar: "/images/game/Genshin Impact.png",
  },
  {
    id: 5,
    nama: "Honkai: Star Rail",
    publisher: "HoYoverse",
    gambar: "/images/game/hokai.png",
  },
  {
    id: 6,
    nama: "Roblox",
    publisher: "Roblox Corp",
    gambar: "/images/game/Roblox.png",
  },
  {
    id: 7,
    nama: "Valorant",
    publisher: "Riot Games",
    gambar: "/images/game/Valorant.png",
  },
];

const nominalByGame = {
  1: [
    { id: "ml-86", label: "86 Diamonds", harga: 20000 },
    { id: "ml-172", label: "172 Diamonds", harga: 40000 },
    { id: "ml-257", label: "257 Diamonds", harga: 60000 },
    { id: "ml-344", label: "344 Diamonds", harga: 80000 },
  ],
  2: [
    { id: "ff-70", label: "70 Diamonds", harga: 10000 },
    { id: "ff-140", label: "140 Diamonds", harga: 20000 },
    { id: "ff-355", label: "355 Diamonds", harga: 50000 },
  ],
  3: [
    { id: "pubg-60", label: "60 UC", harga: 15000 },
    { id: "pubg-325", label: "325 UC", harga: 75000 },
  ],
};

// Nominal default buat game yang belum didaftarin di nominalByGame
const nominalDefault = [
  { id: "def-1", label: "Paket Kecil", harga: 15000 },
  { id: "def-2", label: "Paket Sedang", harga: 35000 },
  { id: "def-3", label: "Paket Besar", harga: 75000 },
];

const favorit = [
  {
    id: 1,
    nama: "Mobile Legends",
    desc: "86 Diamonds",
    harga: "Rp 16.500",
    diskon: "-12%",
  },
  {
    id: 2,
    nama: "Free Fire",
    desc: "100 Diamonds",
    harga: "Rp 17.000",
    diskon: "-15%",
  },
  {
    id: 3,
    nama: "PUBG Mobile",
    desc: "325 UC",
    harga: "Rp 82.000",
    diskon: "-10%",
  },
];

const navItems = [
  { label: "Beranda", icon: "🏠" },
  { label: "Game", icon: "🎮" },
  { label: "Akun", icon: "👤" },
];

export default function Home() {
  const [active, setActive] = useState("Beranda");
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedNominal, setSelectedNominal] = useState(null);
  const [userId, setUserId] = useState("");
  const [zoneId, setZoneId] = useState("");
  // null = belum dicek, "checking" = lagi loading, "success" = sudah bayar
  const [paymentStatus, setPaymentStatus] = useState(null);

  // Dipanggil setiap kali sebuah game diklik, dari mana pun asalnya
  const bukaDetailGame = (game) => {
    setSelectedGame(game);
    setSelectedNominal(null);
    setUserId("");
    setZoneId("");
    setActive("Detail");
  };

  const bukaPembayaran = () => {
    setPaymentStatus(null);
    setActive("Pembayaran");
  };

  const cekStatusPembayaran = () => {
    setPaymentStatus("checking");
    // Simulasi delay pengecekan status (dummy, bukan koneksi asli)
    setTimeout(() => {
      setPaymentStatus("success");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {/* ===== TOP NAVBAR ===== */}
      <header className="bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <img
            src="/images/logoapp.png"
            alt="Beliyu"
            className="h-20 w-auto shrink-0"
          />

          <input
            type="text"
            placeholder="Cari game atau nominal..."
            className="flex-1 max-w-md bg-gray-100 rounded-full px-4 py-2 text-sm text-gray-900 outline-none"
          />

          {/* Menu navigasi — MUNCUL DI PC, HILANG DI HP */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => setActive(item.label)}
                className={`text-sm font-medium ${
                  active === item.label ? "text-orange-600" : "text-gray-600"
                } hover:text-orange-600`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button className="text-xl shrink-0">🔔</button>
        </div>
      </header>

      {/* ===== HALAMAN BERANDA ===== */}
      {active === "Beranda" && (
        <>
          {/* ===== HERO BANNER ===== */}
          <section className="max-w-6xl mx-auto px-4 mt-4">
            <div className="bg-gradient-to-r from-orange-500 to-blue-900 rounded-2xl p-6 md:p-10 text-white">
              <span className="bg-orange-400/80 text-xs font-semibold px-3 py-1 rounded-full">
                Top Up Game
              </span>
              <h2 className="text-2xl md:text-4xl font-extrabold mt-3">
                Lebih Cepat, Lebih{" "}
                <span className="text-orange-300">Murah!</span>
              </h2>
              <p className="text-sm md:text-base mt-2 text-gray-100">
                Top up game favoritmu hanya di Beliyu!
              </p>
              <button
                onClick={() => setActive("Game")}
                className="mt-4 bg-orange-500 hover:bg-orange-600 px-5 py-2 rounded-full font-medium text-sm"
              >
                Top Up Sekarang →
              </button>
            </div>
          </section>

          {/* ===== GAME POPULER (scroll horizontal) ===== */}
          <section className="max-w-6xl mx-auto px-4 mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">🔥 Game Populer</h3>
              <button
                onClick={() => setActive("Game")}
                className="text-orange-600 text-sm font-medium"
              >
                Lihat Semua →
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {games.map((game) => (
                <button
                  key={game.id}
                  onClick={() => bukaDetailGame(game)}
                  className="flex flex-col items-center shrink-0 w-24"
                >
                  <img
                    src={game.gambar}
                    alt={game.nama}
                    className="w-24 h-24 rounded-2xl object-cover shadow"
                  />
                  <span className="text-xs text-center mt-2 text-gray-700">
                    {game.nama}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* ===== TOP UP FAVORIT ===== */}
          <section className="max-w-6xl mx-auto px-4 mt-8">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800">👑 Top Up Favorit</h3>
              <button className="text-orange-600 text-sm font-medium">
                Lihat Semua →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {favorit.map((item) => {
                const game = games.find((g) => g.nama === item.nama);
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl shadow p-4 relative"
                  >
                    <span className="absolute top-3 right-3 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full">
                      {item.diskon}
                    </span>
                    <div className="font-semibold text-gray-800">
                      {item.nama}
                    </div>
                    <div className="text-sm text-gray-500 mb-2">
                      {item.desc}
                    </div>
                    <div className="text-orange-600 font-bold mb-3">
                      {item.harga}
                    </div>
                    <button
                      onClick={() => game && bukaDetailGame(game)}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white py-2 rounded-lg text-sm font-medium"
                    >
                      Beli Sekarang →
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {/* ===== HALAMAN SEMUA GAME ===== */}
      {active === "Game" && (
        <section className="max-w-6xl mx-auto px-4 mt-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Semua Game
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            {games.map((game) => (
              <div
                key={game.id}
                className="bg-white rounded-xl shadow overflow-hidden flex flex-col"
              >
                <img
                  src={game.gambar}
                  alt={game.nama}
                  className="w-full aspect-square object-cover"
                />
                <div className="p-3 flex flex-col flex-1">
                  <span className="text-orange-500 text-xs">
                    {game.publisher}
                  </span>
                  <span className="text-gray-800 text-sm font-semibold mb-3 line-clamp-2">
                    {game.nama}
                  </span>
                  <button
                    onClick={() => bukaDetailGame(game)}
                    className="mt-auto border border-orange-500 text-orange-500 text-xs font-medium py-1.5 rounded-full hover:bg-orange-500 hover:text-white transition"
                  >
                    TOP UP
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ===== HALAMAN DETAIL TOP UP ===== */}
      {active === "Detail" && selectedGame && (
        <section className="max-w-6xl mx-auto px-4 mt-6">
          <button
            onClick={() => setActive("Game")}
            className="text-orange-600 mb-4 flex items-center gap-1 font-medium"
          >
            ← Kembali
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* ===== KOLOM KIRI: FORM ===== */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-xl shadow p-4 flex gap-4 items-center">
                <img
                  src={selectedGame.gambar}
                  alt={selectedGame.nama}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div>
                  <span className="text-orange-500 text-xs">
                    {selectedGame.publisher}
                  </span>
                  <h2 className="font-semibold text-gray-800">
                    {selectedGame.nama}
                  </h2>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-4">
                <h3 className="font-semibold text-gray-800 mb-3">
                  1. Masukkan ID Pengguna
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="ID Pengguna"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-orange-400"
                  />
                  <input
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    placeholder="ID Zona"
                    className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 outline-none focus:border-orange-400"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl shadow p-4">
                <h3 className="font-semibold text-gray-800 mb-3">
                  2. Pilih Jumlah
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(nominalByGame[selectedGame.id] || nominalDefault).map(
                    (item) => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedNominal(item)}
                        className={`border rounded-lg p-3 text-left ${
                          selectedNominal?.id === item.id
                            ? "border-orange-500 bg-orange-50"
                            : "border-gray-200"
                        }`}
                      >
                        <div className="text-sm font-medium text-gray-800">
                          {item.label}
                        </div>
                        <div className="text-orange-600 text-sm font-semibold">
                          Rp {item.harga.toLocaleString("id-ID")}
                        </div>
                      </button>
                    ),
                  )}
                </div>
              </div>
            </div>

            {/* ===== KOLOM KANAN: CHECKOUT ===== */}
            <div className="bg-white rounded-xl shadow p-4 h-fit">
              <h3 className="font-semibold text-gray-800 mb-3">Checkout</h3>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">Item</span>
                <span className="text-gray-800">
                  {selectedNominal?.label || "-"}
                </span>
              </div>
              <div className="flex justify-between text-sm mb-4 pb-4 border-b">
                <span className="text-gray-500">Total</span>
                <span className="text-orange-600 font-bold">
                  Rp {(selectedNominal?.harga || 0).toLocaleString("id-ID")}
                </span>
              </div>
              <button
                onClick={bukaPembayaran}
                disabled={!selectedNominal || !userId}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white py-2.5 rounded-lg font-medium text-sm"
              >
                Beli Sekarang
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ===== HALAMAN PEMBAYARAN (QRIS DUMMY) ===== */}
      {active === "Pembayaran" && selectedGame && (
        <section className="max-w-md mx-auto px-4 mt-6">
          <button
            onClick={() => setActive("Detail")}
            className="text-orange-600 mb-4 flex items-center gap-1 font-medium"
          >
            ← Kembali
          </button>

          <div className="bg-white rounded-xl shadow p-6 text-center">
            <h2 className="font-semibold text-gray-800 mb-1">
              Scan QRIS untuk Membayar
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              {selectedGame.nama} — {selectedNominal?.label}
            </p>

            {/* ===== KOTAK QRIS DUMMY ===== */}
            <div className="mx-auto w-56 h-56 bg-white border-2 border-gray-800 rounded-lg p-3 flex items-center justify-center">
              <div
                className="w-full h-full"
                style={{
                  backgroundImage:
                    "repeating-conic-gradient(#1f2937 0% 25%, #ffffff 0% 50%)",
                  backgroundSize: "20px 20px",
                }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-2">
              (QRIS dummy — simulasi tugas, bukan QRIS asli)
            </p>

            <div className="mt-5 pt-4 border-t">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-500">Total Bayar</span>
                <span className="text-orange-600 font-bold">
                  Rp {(selectedNominal?.harga || 0).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            {/* ===== TOMBOL CEK STATUS ===== */}
            {paymentStatus !== "success" && (
              <button
                onClick={cekStatusPembayaran}
                disabled={paymentStatus === "checking"}
                className="w-full mt-5 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white py-2.5 rounded-lg font-medium text-sm"
              >
                {paymentStatus === "checking"
                  ? "Mengecek..."
                  : "Cek Status Pembayaran"}
              </button>
            )}

            {/* ===== HASIL STATUS ===== */}
            {paymentStatus === "success" && (
              <div className="mt-5 bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="text-3xl mb-1">✅</div>
                <p className="text-green-700 font-semibold">
                  Pembayaran Sukses
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Top up akan diproses ke akun game kamu
                </p>
                <button
                  onClick={() => setActive("Beranda")}
                  className="mt-4 w-full bg-gray-800 hover:bg-gray-900 text-white py-2 rounded-lg text-sm font-medium"
                >
                  Kembali ke Beranda
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ===== BOTTOM NAVBAR — MUNCUL DI HP, HILANG DI PC ===== */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-2 z-20">
        {navItems.map((item) => (
          <button
            key={item.label}
            onClick={() => setActive(item.label)}
            className={`flex flex-col items-center text-xs ${
              active === item.label ? "text-orange-600" : "text-gray-500"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
