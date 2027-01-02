import { env } from "../config/env.js";

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The same words as the plain text, in the shop's colours. A 6-digit code on its own is shown large. */
function htmlOf(text) {
  const paragraphs = text.split("\n\n").map((p) => {
    const html = escapeHtml(p).replace(/\b(\d{6})$/, '<br><b style="font-size:32px;letter-spacing:8px;line-height:2">$1</b>');
    return `<p style="margin:0 0 16px">${html}</p>`;
  });
  return `<div style="max-width:480px;margin:0 auto;font:16px/1.5 Arial,sans-serif;color:#0b0b0d"><p style="margin:0 0 24px;padding:16px 0;border-bottom:4px solid #d30815;font-size:20px;font-weight:bold">Fashionista Engine</p>${paragraphs.join("")}</div>`;
}

/**
 * Sends one email through Brevo. The error says what Brevo answered, never the address or the text.
 * Until the shop is live it may have no Brevo key. Then the email is written to the server's log, which only the shop's
 * own team can open. Never put a code in an answer of the API instead: anyone could then sign in as an admin.
 */
export async function sendMail({ to, subject, text }) {
  if (!env.BREVO_API_KEY || !env.MAIL_FROM) return console.log(`Email not sent, BREVO_API_KEY or MAIL_FROM is not set.\nTo: ${to}\n${subject}\n${text}`);
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env.BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Fashionista Engine", email: env.MAIL_FROM },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: htmlOf(text),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) return;
  const { code } = await res.json().catch(() => ({}));
  throw new Error(`Brevo answered ${res.status}${typeof code === "string" ? ` (${code})` : ""}`);
}
