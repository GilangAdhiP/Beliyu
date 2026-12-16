import "server-only";

export async function sendTransactionEmail({
  email,
  subject,
  htmlContent,
  idempotencyKey,
}) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "Beliyu";

  if (!apiKey || !senderEmail) {
    throw new Error("Konfigurasi Brevo belum lengkap");
  }

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: [
        {
          email: email,
        },
      ],
      subject: subject,
      htmlContent: htmlContent,
      ...(idempotencyKey ? { headers: { idempotencyKey } } : {}),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Pengiriman email Brevo gagal (${response.status})`);
  }

  return await response.json();
}
