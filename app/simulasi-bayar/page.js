"use client";

import { useEffect, useRef, useState } from "react";

export default function SimulasiBayarPage() {
  const started = useRef(false);

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Memproses konfirmasi...");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function confirmPayment() {
      try {
        const token = window.location.hash.slice(1);

        window.history.replaceState(null, "", window.location.pathname);

        if (!/^[a-f0-9]{64}$/.test(token)) {
          setStatus("error");
          setMessage("QR Code tidak valid.");
          return;
        }

        const response = await fetch("/api/pembayaran-simulasi/confirm", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          cache: "no-store",
          body: JSON.stringify({ token }),
        });

        const data = await response.json();

        if (response.ok && data.success && data.status === "simulated_paid") {
          setStatus("success");
          setMessage("Konfirmasi Berhasil!");
          return;
        }

        if (data.status === "expired") {
          setStatus("expired");
          setMessage("QR Code sudah kedaluwarsa.");
          return;
        }

        setStatus("error");
        setMessage("Konfirmasi gagal. Silakan coba lagi.");
      } catch {
        setStatus("error");
        setMessage("Koneksi bermasalah. Silakan pindai ulang QR Code.");
      }
    }

    confirmPayment();
  }, []);

  const success = status === "success";
  const loading = status === "loading";

  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "#FFF7ED",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
        color: "#111827",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          background: "#FFFFFF",
          borderRadius: "24px",
          padding: "32px 24px",
          textAlign: "center",
          boxShadow: "0 10px 40px rgba(0,0,0,0.08)",
        }}
      >
        <h1
          style={{
            fontSize: "32px",
            fontWeight: "bold",
            color: "#F97316",
            marginBottom: "8px",
          }}
        >
          Beliyu
        </h1>

        <p
          style={{
            fontSize: "12px",
            color: "#6B7280",
            marginBottom: "30px",
          }}
        >
          Mode Uji
        </p>

        <div
          style={{
            width: "90px",
            height: "90px",
            borderRadius: "50%",
            margin: "0 auto 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "46px",
            background: loading ? "#FFEDD5" : success ? "#DCFCE7" : "#FEE2E2",
            color: loading ? "#F97316" : success ? "#16A34A" : "#DC2626",
          }}
        >
          {loading ? "…" : success ? "✓" : "!"}
        </div>

        <h2
          aria-live="polite"
          style={{
            fontSize: "22px",
            fontWeight: "bold",
            marginBottom: "12px",
          }}
        >
          {message}
        </h2>

        <p
          style={{
            fontSize: "14px",
            lineHeight: "1.7",
            color: "#6B7280",
          }}
        >
          {loading
            ? "Mohon tunggu sebentar."
            : success
              ? "Status transaksi telah dikonfirmasi dan akan diperbarui secara otomatis."
              : "Silakan kembali ke halaman pembayaran dan periksa QR Code Anda."}
        </p>

        {success && (
          <p
            style={{
              marginTop: "24px",
              fontSize: "13px",
              color: "#6B7280",
            }}
          >
            Anda dapat menutup halaman ini.
          </p>
        )}
      </div>
    </main>
  );
}
