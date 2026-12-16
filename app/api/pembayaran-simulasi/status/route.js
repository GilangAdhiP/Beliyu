import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { supabaseServer } from "../../../../lib/supabase-server";

export const runtime = "nodejs";

function respond(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(request) {
  try {
    // Membaca status token
    const body = await request.json();
    const token = body?.token;

    // Validasi format token
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
      return respond({ error: "Token status tidak valid" }, 400);
    }

    // Mengubah token menjadi hash SHA-256
    const tokenHash = createHash("sha256").update(token).digest("hex");

    // Memeriksa status pembayaran di Supabase
    const { data, error } = await supabaseServer.rpc(
      "check_simulation_payment",
      {
        p_token_hash: tokenHash,
      },
    );

    if (error) {
      return respond({ error: "Gagal memeriksa status pembayaran" }, 500);
    }

    switch (data) {
      case "pending":
        return respond({
          success: true,
          simulation: true,
          status: "pending",
          message: "Menunggu pembayaran simulasi",
        });

      case "simulated_paid":
        return respond({
          success: true,
          simulation: true,
          status: "simulated_paid",
          message: "Pembayaran simulasi berhasil",
        });

      case "expired":
        return respond({
          success: true,
          simulation: true,
          status: "expired",
          message: "Pembayaran sudah kedaluwarsa",
        });

      case "invalid_token":
        return respond(
          {
            success: false,
            status: "invalid_token",
            message: "Token status tidak valid",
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
