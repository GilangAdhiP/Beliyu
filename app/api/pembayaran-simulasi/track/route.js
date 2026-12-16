import { NextResponse } from "next/server";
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
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return respond(
        { success: false, message: "Permintaan tidak valid." },
        400,
      );
    }

    const trxId =
      typeof body.trxId === "string" ? body.trxId.trim().toUpperCase() : "";

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!/^BLY-SIM-[A-F0-9]{32}$/.test(trxId)) {
      return respond(
        {
          success: false,
          message: "Masukkan kode transaksi dengan format BLY-SIM yang valid.",
        },
        400,
      );
    }

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return respond({ success: false, message: "Email tidak valid." }, 400);
    }

    const { data, error } = await supabaseServer.rpc("guest_track_simulation", {
      p_trx_id: trxId,
      p_email: email,
    });

    if (error) {
      console.error("Guest transaction tracking failed:", error.code);

      return respond(
        {
          success: false,
          message: "Gagal melacak transaksi. Silakan coba lagi.",
        },
        500,
      );
    }

    const transaction = Array.isArray(data) ? data[0] : data;

    if (!transaction) {
      return respond(
        {
          success: false,
          message: "Transaksi tidak ditemukan atau email tidak sesuai.",
        },
        404,
      );
    }

    return respond({
      success: true,
      message: "Transaksi berhasil ditemukan.",
      data: {
        id: transaction.id,
        trx_id: transaction.trx_id,
        game_id: transaction.game_id,
        nominal_id: transaction.nominal_id,
        game_name: transaction.game_name,
        game_image: transaction.game_image,
        nominal_name: transaction.nominal_name,
        amount: transaction.amount,
        email: transaction.email,
        player_id: transaction.player_id,
        zone_id: transaction.zone_id,
        status: transaction.status,
        created_at: transaction.created_at,
        expires_at: transaction.expires_at,
        scanned_at: transaction.scanned_at,
      },
    });
  } catch {
    return respond(
      {
        success: false,
        message: "Terjadi kesalahan pada server.",
      },
      500,
    );
  }
}
