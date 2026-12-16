import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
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

export async function POST(request) {
  try {
    // 1. Memeriksa sesi login
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return respond(
        { success: false, message: "Silakan login terlebih dahulu." },
        401,
      );
    }

    const accessToken = authorization.slice(7).trim();

    const {
      data: { user },
      error: userError,
    } = await supabaseServer.auth.getUser(accessToken);

    if (userError || !user || !user.email) {
      return respond(
        { success: false, message: "Sesi login tidak valid." },
        401,
      );
    }

    // 2. Memeriksa password yang dikirim
    const body = await request.json().catch(() => null);
    const password = body?.password;

    if (
      typeof password !== "string" ||
      password.length === 0 ||
      password.length > 1024
    ) {
      return respond(
        { success: false, message: "Masukkan password akun Anda." },
        400,
      );
    }

    // 3. Memeriksa profil dan role pengguna
    const { data: profile, error: profileError } = await supabaseServer
      .from("profiles")
      .select("id, role, deletion_pending")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      return respond(
        { success: false, message: "Gagal memeriksa profil akun." },
        500,
      );
    }

    if (!profile || profile.role !== "customer") {
      return respond(
        { success: false, message: "Akun ini tidak dapat dihapus." },
        403,
      );
    }

    if (profile.deletion_pending) {
      return respond(
        {
          success: false,
          message: "Akun sedang dalam proses penghapusan.",
        },
        409,
      );
    }

    // 4. Membuat client khusus validasi password
    const verificationClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );

    const { data: verification, error: passwordError } =
      await verificationClient.auth.signInWithPassword({
        email: user.email,
        password,
      });

    if (passwordError || verification?.user?.id !== user.id) {
      return respond(
        {
          success: false,
          message: "Verifikasi password gagal.",
        },
        passwordError?.status === 429 ? 429 : 401,
      );
    }

    // 5. Menghapus akun secara permanen
    // Trigger database akan menjalankan anonimisasi
    const { error: deleteError } = await supabaseServer.auth.admin.deleteUser(
      user.id,
      false,
    );

    if (deleteError) {
      console.error("Penghapusan akun gagal.");

      return respond(
        {
          success: false,
          message: "Penghapusan akun gagal. Silakan coba kembali.",
        },
        500,
      );
    }

    // 6. Mengirim hasil penghapusan
    return respond({
      success: true,
      message: "Akun berhasil dihapus secara permanen.",
    });
  } catch {
    console.error("Terjadi kesalahan pada API hapus akun.");

    return respond(
      {
        success: false,
        message: "Terjadi kesalahan pada server.",
      },
      500,
    );
  }
}
