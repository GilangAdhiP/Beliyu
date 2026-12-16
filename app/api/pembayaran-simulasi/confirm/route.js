import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { supabaseServer } from "../../../../lib/supabase-server";
import { sendTransactionEmail } from "../../../../lib/brevo";
import { createReceiptEmail } from "../../../../lib/receipt-email";

export const runtime = "nodejs";

function respond(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

// Mengirim bukti transaksi melalui email
async function sendReceipt(tokenHash) {
  let payment = null;

  try {
    // Mengamankan hak pengiriman email
    const { data, error } = await supabaseServer.rpc(
      "claim_simulation_receipt",
      {
        p_token_hash: tokenHash,
      },
    );

    if (error) {
      console.error("Gagal mengambil hak pengiriman email");
      return;
    }

    payment = data?.[0];

    // Tidak ada hak pengiriman atau email sudah dikirim
    if (!payment) {
      return;
    }

    let receipt;

    try {
      receipt = createReceiptEmail(payment);
    } catch {
      // Email belum dikirim, aman untuk membuka hak pengiriman
      await supabaseServer.rpc("release_simulation_receipt", {
        p_payment_id: payment.id,
      });

      console.error("Gagal membuat template email");
      return;
    }

    // Mengirim email melalui Brevo
    let result;

    try {
      result = await sendTransactionEmail({
        email: payment.email,
        subject: receipt.subject,
        htmlContent: receipt.htmlContent,
        idempotencyKey: payment.id,
      });
    } catch (emailError) {
      const message = emailError?.message || "";

      // Buka kembali hak pengiriman hanya jika
      // permintaan dipastikan ditolak atau belum dikirim
      const definiteFailure =
        message === "Konfigurasi Brevo belum lengkap" ||
        /^Pengiriman email Brevo gagal \((400|401|402|403|404|422|429)\)$/.test(
          message,
        );

      if (definiteFailure) {
        const { error: releaseError } = await supabaseServer.rpc(
          "release_simulation_receipt",
          {
            p_payment_id: payment.id,
          },
        );

        if (releaseError) {
          console.error("Gagal membuka hak pengiriman email");
        }
      }

      // Timeout atau kegagalan yang belum pasti
      // tidak langsung dicoba ulang untuk mencegah duplikat
      console.error("Pengiriman bukti transaksi gagal:", message);
      return;
    }

    // Pastikan Brevo memberikan ID pesan
    if (!result?.messageId) {
      console.error("ID pesan Brevo tidak tersedia");
      return;
    }

    // Mencatat keberhasilan pengiriman
    const { data: completed, error: completeError } = await supabaseServer.rpc(
      "complete_simulation_receipt",
      {
        p_payment_id: payment.id,
        p_message_id: result.messageId,
      },
    );

    if (completeError || completed !== true) {
      console.error("Gagal mencatat pengiriman email");
      return;
    }

    console.log("Bukti transaksi berhasil dikirim");
  } catch {
    console.error("Terjadi kesalahan pada proses email");
  }
}

export async function POST(request) {
  try {
    // Membaca token hasil scan QR
    const body = await request.json();
    const token = body?.token;

    // Validasi format token
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      return respond({ error: "Token pembayaran tidak valid" }, 400);
    }

    // Mengubah token menjadi hash SHA-256
    const tokenHash = createHash("sha256").update(token).digest("hex");

    // Mengonfirmasi pembayaran melalui Supabase
    const { data, error } = await supabaseServer.rpc(
      "confirm_simulation_payment",
      {
        p_token_hash: tokenHash,
      },
    );

    if (error) {
      return respond({ error: "Gagal mengonfirmasi pembayaran" }, 500);
    }

    switch (data) {
      case "simulated_paid":
        // Kirim bukti transaksi
        await sendReceipt(tokenHash);

        return respond({
          success: true,
          simulation: true,
          status: "simulated_paid",
          message: "Pembayaran simulasi berhasil",
        });

      case "already_paid":
        // Coba kirim jika sebelumnya dipastikan gagal.
        // Email yang sudah dikirim tidak akan dikirim ulang.
        await sendReceipt(tokenHash);

        return respond({
          success: true,
          simulation: true,
          status: "simulated_paid",
          message: "Pembayaran sudah dikonfirmasi sebelumnya",
        });

      case "expired":
        return respond(
          {
            success: false,
            status: "expired",
            message: "QR Code sudah kedaluwarsa",
          },
          410,
        );

      case "invalid_token":
        return respond(
          {
            success: false,
            status: "invalid_token",
            message: "QR Code tidak valid",
          },
          404,
        );

      default:
        return respond({ error: "Status pembayaran tidak dikenali" }, 500);
    }
  } catch {
    return respond({ error: "Terjadi kesalahan pada server" }, 500);
  }
}
