import { NextResponse } from "next/server";
import { randomBytes, randomUUID, createHash } from "node:crypto";
import QRCode from "qrcode";
import { supabaseServer } from "../../../../lib/supabase-server";

export const runtime = "nodejs";
const hashToken = (token) => createHash("sha256").update(token).digest("hex");
function respond(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object")
      return respond({ error: "Data tidak valid" }, 400);
    const { gameId, nominalId, email, playerId, zoneId } = body;
    if (
      !Number.isSafeInteger(gameId) ||
      gameId <= 0 ||
      typeof nominalId !== "string" ||
      nominalId.length < 1 ||
      nominalId.length > 100 ||
      typeof email !== "string" ||
      email.length > 254 ||
      typeof playerId !== "string" ||
      playerId.length > 80 ||
      (zoneId != null && (typeof zoneId !== "string" || zoneId.length > 30))
    ) {
      return respond({ error: "Data pembelian tidak valid" }, 400);
    }
    let customerId = null;
    const authorization = request.headers.get("authorization");
    if (authorization) {
      if (!authorization.startsWith("Bearer "))
        return respond({ error: "Sesi tidak valid" }, 401);
      const { data, error } = await supabaseServer.auth.getUser(
        authorization.slice(7),
      );
      if (error || !data.user)
        return respond({ error: "Sesi tidak valid" }, 401);
      customerId = data.user.id;
    }
    const trxId = "BLY-SIM-" + randomUUID().replace(/-/g, "").toUpperCase();
    const scanToken = randomBytes(32).toString("hex");
    const statusToken = randomBytes(32).toString("hex");
    const appUrl = process.env.APP_URL;
    if (!appUrl)
      return respond({ error: "Konfigurasi APP_URL belum tersedia" }, 500);
    const scanUrl = new URL("/simulasi-bayar", appUrl);
    scanUrl.hash = scanToken;
    const qrCode = await QRCode.toDataURL(scanUrl.toString(), {
      width: 320,
      margin: 4,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#FFFFFF" },
    });
    const { data: paymentId, error: paymentError } = await supabaseServer.rpc(
      "create_simulation_payment_v2",
      {
        p_trx_id: trxId,
        p_customer_id: customerId,
        p_game_id: gameId,
        p_nominal_id: nominalId,
        p_email: email,
        p_player_id: playerId,
        p_zone_id: zoneId || null,
        p_token_hash: hashToken(scanToken),
        p_status_token_hash: hashToken(statusToken),
      },
    );
    if (paymentError || !paymentId) {
      const allowed = [
        "Game tidak tersedia",
        "Nominal tidak tersedia",
        "Akun customer tidak valid",
        "Email tidak valid",
        "Player ID tidak valid",
        "Player ID harus berupa angka",
        "Zone ID tidak valid",
      ];
      if (allowed.includes(paymentError?.message))
        return respond({ error: paymentError.message }, 400);
      console.error("SIMULATION CREATE ERROR", paymentError?.code);
      return respond({ error: "Gagal membuat pembayaran simulasi" }, 500);
    }
    const { data: payment, error: readError } = await supabaseServer
      .from("simulation_payments")
      .select("game_name, nominal_name, amount, expires_at")
      .eq("id", paymentId)
      .single();
    if (readError || !payment)
      return respond({ error: "Gagal membaca pembayaran simulasi" }, 500);
    const amount = Number(payment.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0)
      return respond({ error: "Harga tidak valid" }, 500);
    return respond(
      {
        success: true,
        simulation: true,
        paymentId,
        trxId,
        game: payment.game_name,
        nominal: payment.nominal_name,
        amount,
        qrCode,
        statusToken,
        status: "pending",
        expiresIn: Math.max(
          0,
          Math.floor((Date.parse(payment.expires_at) - Date.now()) / 1000),
        ),
      },
      201,
    );
  } catch {
    return respond({ error: "Terjadi kesalahan pada server" }, 500);
  }
}
