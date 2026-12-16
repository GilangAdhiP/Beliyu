/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */

  // Biar server dev Next.js bisa diakses dari HP lewat IP WiFi laptop.
  // Ganti/isi sesuai IP laptop kamu (cek pakai ipconfig/ifconfig).
  allowedDevOrigins: [
    "192.168.1.5",
    "192.168.*.*", // izinkan semua IP di jaringan WiFi lokal
  ],

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
