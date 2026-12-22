// mailer.js — nodemailer transport (env reloaded at server restart)
import nodemailer from "nodemailer";
import { config } from "../config.js";

let _transporter = null;

/**
 * Returns a cached nodemailer transporter.
 * Returns null (with a warning) if email is not configured,
 * so the rest of the app keeps running without SMTP creds.
 */
function getTransporter() {
  if (_transporter) return _transporter;

  const { user, pass } = config.mail;
  if (!user || !pass || pass === "your_gmail_app_password_here") {
    console.warn(
      "[mailer] MAIL_USER / MAIL_PASS not configured — emails are disabled."
    );
    return null;
  }

  _transporter = nodemailer.createTransport({
    host: config.mail.host,
    port: config.mail.port || 587,
    secure: config.mail.secure,
    auth: { user, pass },
  });

  return _transporter;
}

/**
 * Send an email.
 * @param {{ to: string, subject: string, html: string, replyTo?: string }} opts
 * @returns {Promise<{success:boolean, messageId?:string, error?:string}>}
 */
export async function sendMail({ to, subject, html, replyTo }) {
  const transporter = getTransporter();
  if (!transporter) {
    return { success: false, error: "Email not configured" };
  }

  const from = `"${config.mail.fromName}" <${config.mail.fromAddress}>`;

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
    });
    console.log(`[mailer] Sent to ${to} — messageId: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error("[mailer] Failed to send email:", err.message);
    return { success: false, error: err.message };
  }
}
