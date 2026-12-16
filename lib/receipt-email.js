import "server-only";

function escapeHtml(value) {
  return String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function createReceiptEmail(payment) {
  const trxId = escapeHtml(payment.trx_id);
  const game = escapeHtml(payment.game_name);
  const nominal = escapeHtml(payment.nominal_name);
  const playerId = escapeHtml(payment.player_id);
  const zoneId = escapeHtml(payment.zone_id);

  const amount = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(payment.amount));

  const date = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(payment.scanned_at || payment.created_at));

  function detail(label, value) {
    return `
      <tr>
        <td style="padding:8px 0;color:#64748b;">
          ${label}
        </td>
        <td style="padding:8px 0;text-align:right;
          font-weight:600;">
          ${value}
        </td>
      </tr>
    `;
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport"
        content="width=device-width, initial-scale=1">
    </head>
    <body style="margin:0;padding:20px;
      background:#f3f4f6;font-family:Arial,sans-serif;
      color:#111827;">

      <div style="max-width:600px;margin:auto;
        background:#ffffff;border-radius:16px;
        overflow:hidden;">

        <div style="background:#f97316;
          color:#ffffff;padding:28px;text-align:center;">

          <h1 style="margin:0;font-size:34px;">
            Beliyu
          </h1>

          <p style="margin:8px 0 0;">
            Bukti Transaksi
          </p>
        </div>

        <div style="padding:24px;">

          <div style="text-align:center;
            margin-bottom:24px;">

            <div style="font-size:48px;color:#16a34a;">
              &#10004;
            </div>

            <h2 style="color:#16a34a;margin:8px 0;">
              Konfirmasi Berhasil!
            </h2>

            <p style="color:#64748b;">
              Terima kasih telah menggunakan Beliyu.
            </p>
          </div>

          <div style="background:#f8fafc;
            padding:16px;border-radius:10px;">

            <p style="margin:0;color:#64748b;
              font-size:13px;">
              Nomor Transaksi
            </p>

            <p style="font-weight:bold;
              overflow-wrap:anywhere;">
              ${trxId}
            </p>

            <p style="margin:0;font-size:13px;">
              ${escapeHtml(date)} WIB
            </p>
          </div>

          <h3>Detail Pesanan</h3>

          <table style="width:100%;
            border-collapse:collapse;font-size:14px;">

            ${detail("Game", game)}
            ${detail("Produk", nominal)}
            ${detail("User ID", playerId)}

            ${payment.zone_id ? detail("Zone ID", zoneId) : ""}

            ${detail("Metode", "QR Simulasi")}
            ${detail("Status", "Konfirmasi Berhasil")}

          </table>

          <hr style="border:0;
            border-top:1px solid #e5e7eb;
            margin:20px 0;">

          <table style="width:100%;">
            <tr>
              <td style="font-weight:bold;">
                Total Pembayaran
              </td>

              <td style="text-align:right;
                color:#f97316;font-size:24px;
                font-weight:bold;">
                ${escapeHtml(amount)}
              </td>
            </tr>
          </table>

          <div style="margin-top:24px;
            padding:14px;background:#fff7ed;
            border-radius:8px;color:#9a3412;
            font-size:13px;line-height:1.6;">

            Transaksi ini merupakan simulasi
            pembayaran, bukan pembayaran
            uang sungguhan.

          </div>

          <div style="margin-top:24px;
            text-align:center;color:#64748b;
            font-size:13px;line-height:1.6;">

            <p>
              Simpan email ini sebagai bukti
              transaksi simulasi Anda.
            </p>

            <p>
              Terima kasih telah menggunakan Beliyu.
            </p>

            <p>
              &copy; ${new Date().getFullYear()} Beliyu
            </p>

          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return {
    subject: `Bukti Transaksi Beliyu - ${payment.trx_id}`,
    htmlContent,
  };
}
