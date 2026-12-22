import { config } from "../config.js";

const brand = config.mail.fromName || "Aksh Systems";
const replyAddr = config.mail.replyTo || config.mail.fromAddress || "";

const base = (bodyHtml) => `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<style>
  body { margin:0; padding:0; background:#f1f5f9; font-family: 'Segoe UI', system-ui, sans-serif; color:#1e293b; }
  .wrap { max-width:580px; margin:32px auto; background:#fff; border-radius:16px; overflow:hidden; box-shadow:0 4px 24px rgba(15,23,42,.10); }
  .header { background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 60%,#2563eb 100%); padding:32px 36px 28px; }
  .header h1 { margin:0 0 4px; font-size:22px; font-weight:800; color:#fff; letter-spacing:-.02em; }
  .header p  { margin:0; font-size:13px; color:#93c5fd; letter-spacing:.04em; }
  .body { padding:32px 36px; }
  .body p { margin:0 0 16px; font-size:15px; line-height:1.65; color:#334155; }
  .body p:last-child { margin-bottom:0; }
  .message-box { background:#f8fafc; border-left:3px solid #2563eb; border-radius:8px; padding:16px 20px; margin:20px 0; }
  .message-box p { color:#475569; font-size:14px; white-space:pre-wrap; margin:0; }
  .footer { background:#f8fafc; border-top:1px solid #e2e8f0; padding:20px 36px; }
  .footer p { margin:0; font-size:12px; color:#94a3b8; line-height:1.6; }
  .footer a { color:#2563eb; text-decoration:none; }
</style>
</head>
<body>
<div class="wrap">
  ${bodyHtml}
  <div class="footer">
    <p>${brand} · <a href="mailto:${replyAddr}">${replyAddr}</a><br/>
    You are receiving this email because you contacted us via our website.</p>
  </div>
</div>
</body>
</html>`;


/**
 * Auto-reply sent to the visitor immediately after they submit the contact form.
 */
export function autoReplyHtml({ name, message }) {
  return base(`
    <div class="header">
      <h1>${brand}</h1>
      <p>We've received your message</p>
    </div>
    <div class="body">
      <p>Hi <strong>${escHtml(name)}</strong>,</p>
      <p>Thank you for reaching out to us! We have received your message and our team will get back to you within <strong>1–2 business days</strong>.</p>
      <p>Here's a copy of what you sent us:</p>
      <div class="message-box">
        <p>${escHtml(message)}</p>
      </div>
      <p>In the meantime, feel free to browse our website or reach us directly at <a href="mailto:${replyAddr}" style="color:#2563eb">${replyAddr}</a>.</p>
      <p>Warm regards,<br/><strong>${brand} Team</strong></p>
    </div>`);
}

/**
 * Manual reply sent by admin from the dashboard.
 */
export function adminReplyHtml({ name, replyBody, originalMessage }) {
  return base(`
    <div class="header">
      <h1>${brand}</h1>
      <p>A reply to your enquiry</p>
    </div>
    <div class="body">
      <p>Hi <strong>${escHtml(name)}</strong>,</p>
      ${replyBody
        .split("\n\n")
        .map(p => `<p>${escHtml(p).replace(/\n/g, "<br/>")}</p>`)
        .join("")}
      <p style="margin-top:28px;font-size:13px;color:#94a3b8;">— Your original message —</p>
      <div class="message-box">
        <p>${escHtml(originalMessage)}</p>
      </div>
      <p>Warm regards,<br/><strong>${brand} Team</strong></p>
    </div>`);
}

/** Minimal HTML escaping */
function escHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
