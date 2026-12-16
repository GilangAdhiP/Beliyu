import { NextResponse } from "next/server";
import { supabaseServer } from "../../../lib/supabase-server";

export const runtime = "nodejs";

function respond(data, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return respond(
        {
          success: false,
          message: "Permintaan tidak valid.",
        },
        400,
      );
    }

    const action = clean(body.action);
    const email = clean(body.email).toLowerCase();
    const trxId = clean(body.trxId).toUpperCase();
    const ticketCode = clean(body.ticketCode).toUpperCase();
    const name = clean(body.name);
    const category = clean(body.category);
    const message = clean(body.message);

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return respond(
        {
          success: false,
          message: "Email tidak valid.",
        },
        400,
      );
    }

    let result;

    switch (action) {
      case "create": {
        if (
          !/^BLY-SIM-[A-F0-9]{32}$/.test(trxId) ||
          !name ||
          name.length > 100 ||
          !category ||
          category.length > 100 ||
          !message ||
          message.length > 5000
        ) {
          return respond(
            {
              success: false,
              message: "Data komplain belum lengkap atau tidak valid.",
            },
            400,
          );
        }

        result = await supabaseServer.rpc("guest_create_complaint", {
          p_trx_id: trxId,
          p_name: name,
          p_email: email,
          p_category: category,
          p_message: message,
        });

        break;
      }

      case "track": {
        if (!/^BLY-CS-[A-F0-9]{32}$/.test(ticketCode)) {
          return respond(
            {
              success: false,
              message: "Nomor tiket tidak valid.",
            },
            400,
          );
        }

        result = await supabaseServer.rpc("guest_track_complaint", {
          p_ticket_code: ticketCode,
          p_email: email,
        });

        break;
      }

      case "reply": {
        if (
          !/^BLY-CS-[A-F0-9]{32}$/.test(ticketCode) ||
          !message ||
          message.length > 5000
        ) {
          return respond(
            {
              success: false,
              message: "Nomor tiket atau pesan tidak valid.",
            },
            400,
          );
        }

        result = await supabaseServer.rpc("guest_reply_complaint", {
          p_ticket_code: ticketCode,
          p_email: email,
          p_message: message,
        });

        break;
      }

      default:
        return respond(
          {
            success: false,
            message: "Aksi tidak tersedia.",
          },
          400,
        );
    }

    if (result.error) {
      const knownErrors = {
        "Transaksi tidak ditemukan": 404,
        "Tiket komplain tidak ditemukan": 404,
        "Tiket komplain sudah ditutup": 409,
        "Masih terdapat komplain aktif dengan kategori yang sama": 409,
      };

      const errorMessage = result.error.message;

      if (Object.hasOwn(knownErrors, errorMessage)) {
        return respond(
          {
            success: false,
            message: errorMessage,
          },
          knownErrors[errorMessage],
        );
      }

      console.error("Guest complaint RPC failed.");

      return respond(
        {
          success: false,
          message: "Proses komplain gagal. Silakan coba lagi.",
        },
        500,
      );
    }

    const data = Array.isArray(result.data) ? result.data[0] : result.data;

    if (!data) {
      return respond(
        {
          success: false,
          message: "Tiket komplain tidak ditemukan.",
        },
        404,
      );
    }

    let output;

    if (action === "create") {
      output = {
        id: data.id,
        ticket_code: data.ticket_code,
        status: data.status,
        created_at: data.created_at,
      };
    } else if (action === "reply") {
      output = {
        id: data.id,
        sender_role: data.sender_role,
        message: data.message,
        created_at: data.created_at,
      };
    } else {
      output = data;
    }

    return respond(
      {
        success: true,
        message:
          action === "create"
            ? "Komplain berhasil dikirim."
            : action === "reply"
              ? "Balasan berhasil dikirim."
              : "Komplain ditemukan.",
        data: output,
      },
      action === "create" ? 201 : 200,
    );
  } catch {
    console.error("Guest complaint API failed.");

    return respond(
      {
        success: false,
        message: "Terjadi kesalahan pada server.",
      },
      500,
    );
  }
}
