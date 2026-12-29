const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml({ client, preferredDate, sections }) {
  const sectionBlocks = (sections || [])
    .filter((s) => Array.isArray(s.rows) && s.rows.length > 0)
    .map((s) => {
      const rowsHtml = s.rows
        .map(
          ([label, val]) => `
            <tr>
              <td style="padding:8px 12px 8px 0;color:#666666;vertical-align:top;width:190px;font-size:14px;border-bottom:1px solid #eeeeee;">${escapeHtml(label)}</td>
              <td style="padding:8px 0;color:#111111;vertical-align:top;font-size:14px;white-space:pre-wrap;border-bottom:1px solid #eeeeee;">${escapeHtml(val)}</td>
            </tr>`
        )
        .join("");

      return `
        <h2 style="margin:24px 0 8px;font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#111111;">${escapeHtml(s.title)}</h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
          ${rowsHtml}
        </table>`;
    })
    .join("");

  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#f5f4f0;font-family:Arial,Helvetica,sans-serif;color:#111111;">
    <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e5e2dc;padding:32px;">
      <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#666666;">HYBRID.VLT — Booking Enquiry</p>
      <h1 style="margin:0 0 12px;font-size:24px;line-height:1.2;color:#111111;">New enquiry from ${escapeHtml(client?.name || "a client")}</h1>
      <p style="margin:0 0 20px;font-size:14px;color:#555555;">
        Preferred date: <strong>${escapeHtml(preferredDate || "Not specified")}</strong><br />
        Reply directly to this email to respond to ${escapeHtml(client?.name || "the client")} (${escapeHtml(client?.email || "")}).
      </p>
      ${sectionBlocks}
      <p style="margin:28px 0 0;font-size:12px;color:#777777;">
        Sent from the HYBRID.VLT portfolio booking form. Enquiry only — dates are subject to availability and confirmation.
      </p>
    </div>
  </body>
</html>`;
}

export async function sendBookingEmail(payload, env = process.env) {
  const apiKey = env.BREVO_API_KEY?.trim();
  if (!apiKey || apiKey === "xkeysib-your-brevo-api-key-here") {
    return {
      status: 503,
      body: { error: "Brevo API key is not configured yet. Add BREVO_API_KEY to your .env file." },
    };
  }

  const { client, preferredDate, sections, message } = payload || {};
  if (!client?.name || !client?.email) {
    return { status: 400, body: { error: "Missing client name or email address." } };
  }

  const senderEmail = env.BREVO_SENDER_EMAIL?.trim() || "hybrid.crtv@gmail.com";
  const senderName = env.BREVO_SENDER_NAME?.trim() || "HYBRID.VLT Bookings";
  const toEmail = env.BOOKING_TO_EMAIL?.trim() || "hybrid.crtv@gmail.com";

  const subject = `New Booking Enquiry — ${client.name}${preferredDate ? ` (${preferredDate})` : ""}`;

  const brevoRes = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: toEmail, name: "HYBRID.VLT" }],
      replyTo: { email: client.email, name: client.name },
      subject,
      htmlContent: buildEmailHtml({ client, preferredDate, sections }),
      textContent: message || `New booking enquiry from ${client.name} (${client.email})`,
    }),
  });

  if (!brevoRes.ok) {
    const errText = await brevoRes.text().catch(() => "");
    let detail = "Brevo rejected the email request.";
    try {
      const parsed = JSON.parse(errText);
      if (parsed?.message) detail = parsed.message;
    } catch {
      // keep default detail
    }
    return { status: 502, body: { error: detail } };
  }

  const data = await brevoRes.json().catch(() => ({}));
  return { status: 200, body: { ok: true, messageId: data.messageId || null } };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  try {
    let payload = req.body;
    if (typeof payload === "string") {
      payload = JSON.parse(payload);
    } else if (!payload) {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      payload = JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
    }

    const result = await sendBookingEmail(payload, process.env);
    res.statusCode = result.status;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(result.body));
  } catch (err) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ error: err?.message || "Unexpected server error." }));
  }
}
